REVOKE EXECUTE ON FUNCTION public.can_finalize_checkout_order(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.force_customer_order_pending() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.can_view_checkin_photo(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_view_checkin_photo(text) TO authenticated;