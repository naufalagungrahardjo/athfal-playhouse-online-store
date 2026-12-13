# Project rules

- Keep add-to-cart confirmations in CartContext, outside state updater callbacks, so all cart entry points share one notification without duplicate React side effects.
