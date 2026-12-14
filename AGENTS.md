# Project rules

- Keep add-to-cart confirmations in CartContext, outside state updater callbacks, so all cart entry points share one notification without duplicate React side effects.
- Enforce financial editing permissions in database policies as well as the UI; promo writes require super_admin and variant writes require super_admin or orders_manager.
- Customer payment schedules must start unpaid, and rebuilding a schedule must preserve any staff-confirmed payment or uploaded evidence to protect payment history.
- Automatic paid records are allowed only for authenticated staff-created completed manual orders, never ordinary customer checkout; this preserves the existing manual-order workflow.
