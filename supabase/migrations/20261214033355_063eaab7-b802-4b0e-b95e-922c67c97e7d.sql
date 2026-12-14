DO $migration$
DECLARE definition text;
BEGIN
  SELECT pg_get_functiondef('public._setup_order_payments_for_order_impl(uuid)'::regprocedure) INTO definition;
  IF position('CASE WHEN v_idx = 0 THEN ''paid'' ELSE ''unpaid'' END' in definition) = 0 THEN
    RAISE EXCEPTION 'Unexpected payment setup definition';
  END IF;
  definition := replace(definition, 'BEGIN' || chr(10) || '  DELETE FROM public.order_payments WHERE order_id = p_order_id;', 'BEGIN' || chr(10) || '  -- Never rebuild a schedule once staff have confirmed any payment.' || chr(10) || '  PERFORM 1 FROM public.orders WHERE id = p_order_id FOR UPDATE;' || chr(10) || '  IF EXISTS (SELECT 1 FROM public.order_payments WHERE order_id = p_order_id AND (status = ''paid'' OR paid_at IS NOT NULL OR evidence_url IS NOT NULL)) THEN RETURN true; END IF;' || chr(10) || '  DELETE FROM public.order_payments WHERE order_id = p_order_id;');
  definition := replace(definition, 'CASE WHEN v_idx = 0 THEN ''paid'' ELSE ''unpaid'' END', '''unpaid''');
  definition := replace(definition, 'CASE WHEN v_idx = 0 THEN now() ELSE NULL END', 'NULL');
  definition := replace(definition, '''paid'',' || chr(10) || '        now(),', '''unpaid'',' || chr(10) || '        NULL,');
  EXECUTE definition;
END;
$migration$;
DROP TRIGGER IF EXISTS trg_auto_mark_order_paid ON public.orders;
CREATE OR REPLACE FUNCTION public.auto_mark_order_paid() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$ BEGIN RETURN NEW; END; $$;
ALTER POLICY "Admins or owners can insert order payments" ON public.order_payments TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.admin_accounts a WHERE lower(a.email) = lower(auth.email()) AND a.role IN ('super_admin','orders_manager','order_staff')));
ALTER POLICY "Promo managers can insert promo_codes" ON public.promo_codes TO authenticated WITH CHECK (public.is_super_admin(auth.email()));
ALTER POLICY "Promo managers can update promo_codes" ON public.promo_codes TO authenticated USING (public.is_super_admin(auth.email())) WITH CHECK (public.is_super_admin(auth.email()));
ALTER POLICY "Promo managers can delete promo_codes" ON public.promo_codes TO authenticated USING (public.is_super_admin(auth.email()));
ALTER POLICY "Admins can insert product variants" ON public.product_variants TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.admin_accounts a WHERE lower(a.email) = lower(auth.email()) AND a.role IN ('super_admin','orders_manager')));
ALTER POLICY "Admins can update product variants" ON public.product_variants TO authenticated USING (EXISTS (SELECT 1 FROM public.admin_accounts a WHERE lower(a.email) = lower(auth.email()) AND a.role IN ('super_admin','orders_manager'))) WITH CHECK (EXISTS (SELECT 1 FROM public.admin_accounts a WHERE lower(a.email) = lower(auth.email()) AND a.role IN ('super_admin','orders_manager')));