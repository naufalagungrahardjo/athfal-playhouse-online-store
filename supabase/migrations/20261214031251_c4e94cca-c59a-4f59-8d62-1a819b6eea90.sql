
-- lovable-cron-fallback-reviewed: existing 5-minute billing reminder job, only rotating its secret; cadence unchanged
-- Helper: may the current caller run checkout follow-up steps on this order?
CREATE OR REPLACE FUNCTION public.can_finalize_checkout_order(p_order_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
  SELECT public.is_admin_account(auth.email())
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = p_order_id
        AND o.status = 'pending'
        AND o.created_at > now() - interval '30 minutes'
        AND ((auth.uid() IS NOT NULL AND o.user_id = auth.uid()) OR o.user_id IS NULL)
    );
$$;

-- Guard wrappers inside the exposed routines
CREATE OR REPLACE FUNCTION public.assign_order_unique_code(p_order_id uuid)
 RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $function$
DECLARE v_code integer; v_existing integer;
BEGIN
  IF NOT public.can_finalize_checkout_order(p_order_id) THEN RAISE EXCEPTION 'Not authorized'; END IF;
  SELECT unique_code INTO v_existing FROM public.orders WHERE id = p_order_id;
  IF v_existing IS NOT NULL THEN RETURN v_existing; END IF;
  v_code := nextval('public.order_unique_code_seq');
  UPDATE public.orders SET unique_code = v_code, total_amount = total_amount + v_code, updated_at = now() WHERE id = p_order_id;
  RETURN v_code;
END; $function$;

CREATE OR REPLACE FUNCTION public.get_order_lookup_token(p_order_id uuid)
 RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
  SELECT lookup_token FROM public.orders
  WHERE id = p_order_id AND public.can_finalize_checkout_order(p_order_id) LIMIT 1;
$$;

-- Payment setup: non-admins only once, on a fresh pending order with no payments yet
ALTER FUNCTION public.setup_order_payments_for_order(uuid) RENAME TO _setup_order_payments_for_order_impl;
REVOKE EXECUTE ON FUNCTION public._setup_order_payments_for_order_impl(uuid) FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION public.setup_order_payments_for_order(p_order_id uuid)
 RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
BEGIN
  IF NOT public.is_admin_account(auth.email()) THEN
    IF NOT public.can_finalize_checkout_order(p_order_id) THEN RAISE EXCEPTION 'Not authorized'; END IF;
  END IF;
  RETURN public._setup_order_payments_for_order_impl(p_order_id);
END; $$;
CREATE OR REPLACE FUNCTION public.setup_payments_after_order_items()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
DECLARE v_order_id uuid;
BEGIN
  FOR v_order_id IN SELECT DISTINCT order_id FROM new_items LOOP
    PERFORM public._setup_order_payments_for_order_impl(v_order_id);
  END LOOP;
  RETURN NULL;
END; $$;

-- Stock deduction
ALTER FUNCTION public.deduct_stock_for_order(uuid) RENAME TO _deduct_stock_for_order_impl;
REVOKE EXECUTE ON FUNCTION public._deduct_stock_for_order_impl(uuid) FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION public.deduct_stock_for_order(p_order_id uuid)
 RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
BEGIN
  IF NOT public.can_finalize_checkout_order(p_order_id) THEN RAISE EXCEPTION 'Not authorized'; END IF;
  RETURN public._deduct_stock_for_order_impl(p_order_id);
END; $$;

-- Stock restore: admins only (and internal callers)
ALTER FUNCTION public.restore_stock_for_order(uuid) RENAME TO _restore_stock_for_order_impl;
REVOKE EXECUTE ON FUNCTION public._restore_stock_for_order_impl(uuid) FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION public.restore_stock_for_order(p_order_id uuid)
 RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
BEGIN
  IF NOT public.is_admin_account(auth.email()) THEN RAISE EXCEPTION 'Not authorized'; END IF;
  RETURN public._restore_stock_for_order_impl(p_order_id);
END; $$;

CREATE OR REPLACE FUNCTION public.auto_cancel_stale_orders()
 RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $function$
DECLARE rec RECORD; cancelled_count integer := 0;
BEGIN
  FOR rec IN SELECT id FROM public.orders WHERE status = 'pending' AND created_at < (now() - interval '12 hours') LOOP
    PERFORM public._restore_stock_for_order_impl(rec.id);
    UPDATE public.orders SET status = 'cancelled', updated_at = now() WHERE id = rec.id;
    cancelled_count := cancelled_count + 1;
  END LOOP;
  RETURN cancelled_count;
END; $function$;
REVOKE EXECUTE ON FUNCTION public.auto_cancel_stale_orders() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.auto_cancel_stale_orders() TO service_role;

-- MDR expense
ALTER FUNCTION public.create_mdr_expense_for_order(uuid) RENAME TO _create_mdr_expense_for_order_impl;
REVOKE EXECUTE ON FUNCTION public._create_mdr_expense_for_order_impl(uuid) FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION public.create_mdr_expense_for_order(p_order_id uuid)
 RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
BEGIN
  IF NOT public.can_finalize_checkout_order(p_order_id) THEN RAISE EXCEPTION 'Not authorized'; END IF;
  RETURN public._create_mdr_expense_for_order_impl(p_order_id);
END; $$;

-- Promo usage: only via a fresh order that carries the code
REVOKE EXECUTE ON FUNCTION public.increment_promo_usage(uuid, integer) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.increment_promo_usage_by_code(text) FROM PUBLIC, anon, authenticated;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS promo_usage_counted boolean NOT NULL DEFAULT false;
CREATE OR REPLACE FUNCTION public.increment_promo_usage_for_order(p_order_id uuid)
 RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
DECLARE v_code text; v_counted boolean; v_ok boolean;
BEGIN
  IF NOT public.can_finalize_checkout_order(p_order_id) THEN RAISE EXCEPTION 'Not authorized'; END IF;
  SELECT promo_code, promo_usage_counted INTO v_code, v_counted FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF v_code IS NULL OR trim(v_code) = '' THEN RETURN false; END IF;
  IF v_counted THEN RETURN true; END IF;
  v_ok := public.increment_promo_usage_by_code(v_code);
  IF v_ok THEN UPDATE public.orders SET promo_usage_counted = true WHERE id = p_order_id; END IF;
  RETURN v_ok;
END; $$;
GRANT EXECUTE ON FUNCTION public.increment_promo_usage_for_order(uuid) TO anon, authenticated;

-- Internal-only session helpers
REVOKE EXECUTE ON FUNCTION public.ensure_program_session_date(uuid, date) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_session_number(uuid, date) FROM PUBLIC, anon, authenticated;

-- Guest order items: only while the order has no items yet (single checkout batch)
CREATE OR REPLACE FUNCTION public.can_insert_order_item(p_order_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
  SELECT public.is_admin_account(auth.email())
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = p_order_id AND o.status = 'pending'
        AND o.created_at > now() - interval '30 minutes'
        AND ((auth.uid() IS NOT NULL AND o.user_id = auth.uid()) OR o.user_id IS NULL)
        AND NOT EXISTS (SELECT 1 FROM public.order_items oi WHERE oi.order_id = o.id)
    );
$$;

-- Non-admin order creation must start as pending
CREATE OR REPLACE FUNCTION public.force_customer_order_pending()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
BEGIN
  IF NOT public.is_admin_account(auth.email()) THEN
    NEW.status := 'pending';
    NEW.payment_confirmed := false;
    NEW.promo_usage_counted := false;
    NEW.amount_paid := 0;
  END IF;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS force_customer_order_pending_trigger ON public.orders;
CREATE TRIGGER force_customer_order_pending_trigger BEFORE INSERT ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.force_customer_order_pending();

-- Enrollment only for paid (processing/completed) orders
CREATE OR REPLACE FUNCTION public.auto_enroll_order_to_active_programs(p_order_id uuid)
 RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $function$
DECLARE v_order record; v_program_id uuid; v_student_id uuid; v_row_count integer := 0; v_total_inserted integer := 0;
BEGIN
  SELECT o.id, o.child_name, o.status INTO v_order FROM public.orders o WHERE o.id = p_order_id LIMIT 1;
  IF NOT FOUND OR trim(coalesce(v_order.child_name, '')) = '' OR v_order.status NOT IN ('processing','completed') THEN
    RETURN 0;
  END IF;
  v_student_id := public.ensure_student_from_child_name(v_order.child_name);
  IF v_student_id IS NULL THEN RETURN 0; END IF;
  FOR v_program_id IN
    SELECT DISTINCT cp.id FROM public.class_programs cp
    JOIN public.order_items oi ON oi.order_id = p_order_id
    WHERE coalesce(array_length(cp.source_product_names, 1), 0) > 0
      AND cp.end_date >= CURRENT_DATE
      AND public.program_matches_product_names(cp.source_product_names, oi.product_name)
  LOOP
    INSERT INTO public.student_enrollments (student_id, program_id) VALUES (v_student_id, v_program_id)
    ON CONFLICT (student_id, program_id) DO NOTHING;
    GET DIAGNOSTICS v_row_count = ROW_COUNT;
    v_total_inserted := v_total_inserted + v_row_count;
  END LOOP;
  RETURN v_total_inserted;
END; $function$;
REVOKE EXECUTE ON FUNCTION public.auto_enroll_order_to_active_programs(uuid) FROM PUBLIC, anon, authenticated;

-- Child attendance only for paid orders
CREATE OR REPLACE FUNCTION public.get_my_child_attendance()
 RETURNS TABLE(record_kind text, record_id uuid, student_id uuid, student_name text, program_id uuid, program_name text, meeting_number integer, event_type text, event_time timestamp with time zone, photo_url text, attendance_status text, attendance_date date, teacher_email text, session_date date)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $function$
  WITH my_email AS (SELECT lower(auth.email()) AS email),
  my_children AS (
    SELECT DISTINCT s.id AS student_id, s.name AS student_name
    FROM public.orders o
    JOIN public.students s ON public.normalize_student_program_text(s.name) = public.normalize_student_program_text(o.child_name)
    WHERE lower(o.customer_email) = (SELECT email FROM my_email)
      AND o.status IN ('processing','completed')
      AND trim(coalesce(o.child_name, '')) <> ''
  )
  SELECT 'checkinout'::text, c.id, c.student_id, mc.student_name, c.program_id, cp.name,
    c.meeting_number, c.event_type, c.event_time, c.photo_url, NULL::text, NULL::date, c.teacher_email,
    COALESCE(c.session_date, (c.event_time AT TIME ZONE 'UTC')::date)
  FROM public.student_checkinout c
  JOIN my_children mc ON mc.student_id = c.student_id
  LEFT JOIN public.class_programs cp ON cp.id = c.program_id
  UNION ALL
  SELECT 'attendance'::text, a.id, se.student_id, mc.student_name, se.program_id, cp.name,
    a.meeting_number, NULL::text, NULL::timestamptz, NULL::text, a.attendance_status, a.date, a.teacher_email,
    COALESCE(a.session_date, a.date)
  FROM public.student_attendance a
  JOIN public.student_enrollments se ON se.id = a.enrollment_id
  JOIN my_children mc ON mc.student_id = se.student_id
  LEFT JOIN public.class_programs cp ON cp.id = se.program_id
  ORDER BY 9 DESC NULLS LAST, 12 DESC NULLS LAST;
$function$;

-- Teacher list only for verified parents / staff
CREATE OR REPLACE FUNCTION public.list_teacher_recipients()
 RETURNS TABLE(email text, name text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
  SELECT a.email, COALESCE(NULLIF(trim(u.name), ''), a.email) AS name
  FROM public.admin_accounts a
  LEFT JOIN public.users u ON u.email = a.email
  WHERE a.role = 'teacher' AND public.can_access_student_menu()
  ORDER BY name;
$$;

-- Parent message threads only for verified buyers
DROP POLICY IF EXISTS "Parents can create own threads" ON public.parent_messages;
CREATE POLICY "Parents can create own threads" ON public.parent_messages FOR INSERT TO authenticated
WITH CHECK (auth.uid() IS NOT NULL AND parent_user_id = auth.uid() AND lower(parent_email) = lower(auth.email()) AND public.can_access_student_menu());

-- Evidence: folder owner must still be staff
DROP POLICY IF EXISTS "Staff and admins can view evidence" ON storage.objects;
CREATE POLICY "Staff and admins can view evidence" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'teacher-evidence' AND EXISTS (SELECT 1 FROM public.admin_accounts a WHERE a.email = auth.email()));

-- Parents may view check-in photos of their own children
CREATE OR REPLACE FUNCTION public.can_view_checkin_photo(p_name text)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.get_my_child_attendance() r
    WHERE r.photo_url = 'teacher-evidence:' || p_name
  );
$$;
CREATE POLICY "Parents can view their children's checkin photos" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'teacher-evidence' AND public.can_view_checkin_photo(name));

-- Convert stored long-lived signed links to plain storage paths
UPDATE public.student_checkinout
SET photo_url = 'teacher-evidence:' || regexp_replace(split_part(photo_url, '/teacher-evidence/', 2), '\?.*$', '')
WHERE photo_url LIKE '%/object/sign/teacher-evidence/%';
UPDATE public.teacher_attendance
SET evidence_url = 'teacher-evidence:' || regexp_replace(split_part(evidence_url, '/teacher-evidence/', 2), '\?.*$', '')
WHERE evidence_url LIKE '%/object/sign/teacher-evidence/%';

-- Rotate the billing reminder secret and read it at run time instead of embedding it
UPDATE public.cron_secrets SET secret = encode(extensions.gen_random_bytes(32), 'hex') WHERE name = 'send-billing-reminders';
SELECT cron.unschedule('send-billing-reminders-every-5-min');
SELECT cron.schedule(
  'send-billing-reminders-every-5-min',
  '*/5 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://wjfsfojfeyznnddxfspx.supabase.co/functions/v1/send-billing-reminders',
    headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',(SELECT secret FROM public.cron_secrets WHERE name='send-billing-reminders')),
    body := '{}'::jsonb
  );
  $$
);
