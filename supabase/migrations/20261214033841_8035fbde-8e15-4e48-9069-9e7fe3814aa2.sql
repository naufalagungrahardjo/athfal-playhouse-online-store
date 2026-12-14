-- Regression tests: every fixture and mutation is rolled back in a subtransaction.
DO $tests$
DECLARE
  product_uuid uuid := gen_random_uuid();
  product_key text := 'security-test-' || product_uuid::text;
  variant_uuid uuid := gen_random_uuid();
  full_order uuid := gen_random_uuid();
  division_order uuid := gen_random_uuid();
  manual_order uuid := gen_random_uuid();
  staff_checkout uuid := gen_random_uuid();
  payment_uuid uuid;
  test_promo uuid := gen_random_uuid();
  test_email text;
  test_role text;
  affected integer;
  allowed boolean;
  denied boolean;
BEGIN
  BEGIN
    INSERT INTO public.products(id,product_id,name,description,price,image,category,tax,stock)
    VALUES(product_uuid,product_key,'Payment regression test','Temporary fixture',100,'test','test',0,10);
    INSERT INTO public.product_variants(id,product_id,name,price,price_divisions)
    VALUES(variant_uuid,product_uuid,'Division regression test',50,'[50,70]'::jsonb);
    INSERT INTO public.orders(id,customer_name,customer_email,customer_phone,payment_method,subtotal,tax_amount,total_amount,status,notes)
    VALUES(full_order,'Security Test','security-test@example.invalid','081234567890','Transfer',0,0,0,'completed','[Manual Order]'),
          (division_order,'Security Test','security-test@example.invalid','081234567890','Transfer',0,0,0,'pending',NULL);
    IF EXISTS(SELECT 1 FROM public.order_payments WHERE order_id IN(full_order,division_order)) THEN
      RAISE EXCEPTION 'Order creation must not auto-record a paid payment';
    END IF;
    INSERT INTO public.order_items(order_id,product_id,product_name,product_price,quantity)
    VALUES(full_order,product_key,'Payment regression test',100,1),
          (division_order,product_key || '__variant_' || variant_uuid::text,'Division regression test',50,1);
    IF (SELECT count(*) FROM public.order_payments WHERE order_id=full_order) <> 1 THEN
      RAISE EXCEPTION 'Full payment schedule is missing';
    END IF;
    IF (SELECT count(*) FROM public.order_payments WHERE order_id=division_order) <> 2 THEN
      RAISE EXCEPTION 'Division payment schedule is missing';
    END IF;
    IF EXISTS(SELECT 1 FROM public.order_payments WHERE order_id IN(full_order,division_order) AND (status <> 'unpaid' OR paid_at IS NOT NULL)) THEN
      RAISE EXCEPTION 'Every new payment must be unpaid with no paid date';
    END IF;
    IF EXISTS(SELECT 1 FROM public.orders WHERE id IN(full_order,division_order) AND amount_paid <> 0) THEN
      RAISE EXCEPTION 'New unpaid orders must contribute zero paid revenue';
    END IF;
    SELECT id INTO payment_uuid FROM public.order_payments WHERE order_id=full_order;
    UPDATE public.order_payments SET status='paid',paid_at=now(),evidence_url='test-evidence' WHERE id=payment_uuid;
    PERFORM public._setup_order_payments_for_order_impl(full_order);
    IF NOT EXISTS(SELECT 1 FROM public.order_payments WHERE id=payment_uuid AND status='paid' AND evidence_url='test-evidence') THEN
      RAISE EXCEPTION 'Repeated setup must preserve confirmed payments and evidence';
    END IF;
    INSERT INTO public.promo_codes(id,code,discount_percentage)
    VALUES(test_promo,'TEST' || upper(replace(test_promo::text,'-','')),10);

    FOREACH test_role IN ARRAY ARRAY['order_staff','orders_manager','super_admin'] LOOP
      test_email := test_role || '-' || product_uuid::text || '@example.invalid';
      INSERT INTO public.admin_accounts(email,role) VALUES(test_email,test_role::public.admin_role);
      PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'email',test_email,'role','authenticated')::text,true);
      PERFORM set_config('request.jwt.claim.email',test_email,true);
      SET LOCAL ROLE authenticated;
      allowed := test_role='super_admin';
      UPDATE public.promo_codes SET description='Permission test' WHERE id=test_promo;
      GET DIAGNOSTICS affected = ROW_COUNT;
      IF (affected=1) <> allowed THEN RAISE EXCEPTION 'Incorrect promo update permission for %',test_role; END IF;
      denied := false;
      BEGIN
        INSERT INTO public.promo_codes(code,discount_percentage) VALUES('INSERT' || upper(replace(gen_random_uuid()::text,'-','')),10);
      EXCEPTION WHEN insufficient_privilege THEN denied:=true;
      END;
      IF denied=allowed THEN RAISE EXCEPTION 'Incorrect promo insert permission for %',test_role; END IF;
      DELETE FROM public.promo_codes WHERE id=test_promo;
      GET DIAGNOSTICS affected = ROW_COUNT;
      IF (affected=1) <> allowed THEN RAISE EXCEPTION 'Incorrect promo delete permission for %',test_role; END IF;
      allowed := test_role IN('super_admin','orders_manager');
      UPDATE public.product_variants SET price=50 WHERE id=variant_uuid;
      GET DIAGNOSTICS affected = ROW_COUNT;
      IF (affected=1) <> allowed THEN RAISE EXCEPTION 'Incorrect variant update permission for %',test_role; END IF;
      denied:=false;
      BEGIN
        INSERT INTO public.product_variants(product_id,name,price) VALUES(product_uuid,'Permission test',50);
      EXCEPTION WHEN insufficient_privilege THEN denied:=true;
      END;
      IF denied=allowed THEN RAISE EXCEPTION 'Incorrect variant insert permission for %',test_role; END IF;
      SET LOCAL ROLE postgres;
    END LOOP;
    -- Completed staff-entered manual orders remain paid; staff customer checkout does not.
    INSERT INTO public.orders(id,customer_name,customer_email,customer_phone,payment_method,subtotal,tax_amount,total_amount,status,notes)
    VALUES(manual_order,'Security Test','security-test@example.invalid','081234567890','Transfer',100,0,100,'completed','[Manual Order]'),
          (staff_checkout,'Security Test','security-test@example.invalid','081234567890','Transfer',100,0,100,'pending',NULL);
    IF NOT EXISTS(SELECT 1 FROM public.orders WHERE id=manual_order AND amount_paid=100) THEN
      RAISE EXCEPTION 'Completed manual orders entered by staff must keep their paid balance';
    END IF;
    INSERT INTO public.order_items(order_id,product_id,product_name,product_price,quantity)
    VALUES(staff_checkout,product_key,'Payment regression test',100,1);
    IF EXISTS(SELECT 1 FROM public.order_payments WHERE order_id=staff_checkout AND status <> 'unpaid') THEN
      RAISE EXCEPTION 'Staff customer checkout must still start unpaid';
    END IF;
    -- A signed-in buyer cannot insert a fake paid row, even for their own order.
    PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'email','buyer@example.invalid','role','authenticated')::text,true);
    PERFORM set_config('request.jwt.claim.email','buyer@example.invalid',true);
    UPDATE public.orders SET user_id=auth.uid() WHERE id=division_order;
    SET LOCAL ROLE authenticated;
    denied:=false;
    BEGIN
      INSERT INTO public.order_payments(order_id,payment_number,amount,status,paid_at)
      VALUES(division_order,3,100,'paid',now());
    EXCEPTION WHEN insufficient_privilege THEN denied:=true;
    END;
    IF NOT denied THEN RAISE EXCEPTION 'Buyers must not create paid records'; END IF;
    SET LOCAL ROLE postgres;
    RAISE SQLSTATE 'Z0001' USING MESSAGE='All payment and financial permission tests passed; rolling back fixtures';
  EXCEPTION WHEN SQLSTATE 'Z0001' THEN
    RAISE NOTICE 'All payment and financial permission tests passed; no fixtures retained';
  END;
END;
$tests$;
