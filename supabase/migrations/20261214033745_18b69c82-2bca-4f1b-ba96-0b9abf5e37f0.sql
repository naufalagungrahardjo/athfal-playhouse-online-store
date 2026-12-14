CREATE OR REPLACE FUNCTION public.auto_mark_order_paid() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF NOT COALESCE(public.is_admin_account(auth.email()), false)
     OR NEW.status <> 'completed'
     OR COALESCE(NEW.notes, '') NOT LIKE '[Manual Order]%'
     OR NEW.total_amount <= 0 THEN
    RETURN NEW;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.order_payments WHERE order_id = NEW.id) THEN
    INSERT INTO public.order_payments(order_id, payment_number, amount, status, notes, paid_at)
    VALUES (NEW.id, 1, NEW.total_amount, 'paid', 'Completed manual order entered by staff', now());
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER trg_auto_mark_order_paid AFTER INSERT ON public.orders FOR EACH ROW EXECUTE FUNCTION public.auto_mark_order_paid();