import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { CartItem } from '@/contexts/CartContext';
import { logger } from '@/utils/logger';
import { getBaseProductId, getVariantIdFromProductId } from '@/lib/orderItemMetadata';

interface OrderData {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress?: string;
  guardianStatus?: string;
  paymentMethod: string;
  notes?: string;
  childName?: string;
  childAge?: string;
  childBirthdate?: string;
  childGender?: string;
  items: CartItem[];
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  promoCode?: string | null;
  discountAmount?: number;
  promoCodeId?: string | null;
}

export const useOrderProcessing = () => {
  const [processing, setProcessing] = useState(false);
  const { toast } = useToast();

  const processOrder = async (orderData: OrderData): Promise<{ success: boolean; orderId?: string; lookupToken?: string }> => {
    try {
      setProcessing(true);
      const errorId = `ORD-${Date.now()}`;

      // Validate stock from database - aggregate quantities per base product
      const qtyByBase: Record<string, number> = {};
      for (const item of orderData.items) {
        const base = getBaseProductId(item.product.id);
        qtyByBase[base] = (qtyByBase[base] || 0) + item.quantity;
      }

      const baseIds = Object.keys(qtyByBase);
      const { data: freshStock, error: stockError } = await supabase
        .from('products')
        .select('product_id, stock, name, is_sold_out')
        .in('product_id', baseIds);

      if (stockError || !freshStock) {
        toast({ variant: "destructive", title: "Stock Error", description: `Could not verify stock. [${errorId}]` });
        setProcessing(false);
        return { success: false };
      }

      for (const [baseId, totalQty] of Object.entries(qtyByBase)) {
        const product = freshStock.find(p => p.product_id === baseId);
        const effectiveStock = product?.is_sold_out ? 0 : (product?.stock ?? 0);
        if (!product || effectiveStock <= 0) {
          toast({ variant: "destructive", title: "Product Sold Out", description: `${product?.name || baseId} is sold out.` });
          setProcessing(false);
          return { success: false };
        }
        if (totalQty > effectiveStock) {
          toast({ variant: "destructive", title: "Insufficient Stock", description: `There are only ${effectiveStock} stock available left for ${product.name}, please adjust your cart before proceeding check out` });
          setProcessing(false);
          return { success: false };
        }
      }

      // Validate per-variant quota limits
      const qtyByVariant: Record<string, number> = {};
      for (const item of orderData.items) {
        const variantId = getVariantIdFromProductId(item.product.id);
        if (variantId) {
          qtyByVariant[variantId] = (qtyByVariant[variantId] || 0) + item.quantity;
        }
      }
      const variantIds = Object.keys(qtyByVariant);
      if (variantIds.length > 0) {
        const { data: freshVariants, error: variantError } = await supabase
          .from('product_variants')
          .select('id, name, quota_limit, quota_sold')
          .in('id', variantIds);
        if (variantError) {
          toast({ variant: "destructive", title: "Stock Error", description: `Could not verify variant availability. [${errorId}]` });
          setProcessing(false);
          return { success: false };
        }
        for (const [variantId, totalQty] of Object.entries(qtyByVariant)) {
          const variant: any = (freshVariants || []).find((v: any) => v.id === variantId);
          if (!variant || variant.quota_limit === null || variant.quota_limit === undefined) continue;
          const remaining = Math.max(0, variant.quota_limit - (variant.quota_sold ?? 0));
          if (remaining <= 0) {
            toast({ variant: "destructive", title: "Option Sold Out", description: `The option "${variant.name}" is no longer available.` });
            setProcessing(false);
            return { success: false };
          }
          if (totalQty > remaining) {
            toast({ variant: "destructive", title: "Insufficient Quota", description: `Only ${remaining} left for "${variant.name}", please adjust your cart before checkout.` });
            setProcessing(false);
            return { success: false };
          }
        }
      }

      // Validate required fields for guest orders
      if (
        !orderData.customerName ||
        !orderData.customerEmail ||
        !orderData.customerPhone ||
        !orderData.paymentMethod ||
        typeof orderData.subtotal !== "number" ||
        typeof orderData.taxAmount !== "number" ||
        typeof orderData.totalAmount !== "number"
      ) {
        toast({
          variant: "destructive",
          title: "Order Error",
          description: `One or more required fields are missing! Please check your checkout form. [${errorId}]`
        });
        setProcessing(false);
        return { success: false };
      }

      // Validate phone number format (must contain at least 7 digits) to match the
      // database trigger, so the customer gets a clear, actionable message.
      const phoneDigits = (orderData.customerPhone || '').replace(/\D/g, '');
      if (phoneDigits.length < 7) {
        toast({
          variant: "destructive",
          title: "Invalid Phone Number",
          description: `Please enter a valid phone number (at least 7 digits). [${errorId}]`
        });
        setProcessing(false);
        return { success: false };
      }

      // Validate email format to match the database trigger.
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(orderData.customerEmail)) {
        toast({
          variant: "destructive",
          title: "Invalid Email",
          description: `Please enter a valid email address. [${errorId}]`
        });
        setProcessing(false);
        return { success: false };
      }

      // Enforce promo code usage limit BEFORE creating order
      if (orderData.promoCodeId && orderData.promoCode) {
        // Pre-validate and increment promo usage
        
        // Use SECURITY DEFINER RPC to validate (works for anonymous users too)
        const { data: promoResult, error: promoCheckError } = await supabase
          .rpc('validate_promo_code', { code_input: orderData.promoCode });

        if (promoCheckError || !promoResult || promoResult.length === 0) {
          logger.error(`[${errorId}] Promo pre-check failed`);
          toast({
            variant: "destructive",
            title: "Promo unavailable",
            description: `The promo code is not valid or has expired. [${errorId}]`
          });
          setProcessing(false);
          return { success: false };
        }

        // Usage is reserved right after the order is created (tied to that order).
        // Promo usage reserved successfully
      }

      // Check current user status
      const { data: { user } } = await supabase.auth.getUser();

      // Generate order ID client-side so we don't need .select() (which requires SELECT RLS permission)
      const orderId = crypto.randomUUID();

      // Create the order with all required fields
      const orderInsert = {
        id: orderId,
        user_id: user?.id || null, // Explicitly set user_id
        customer_name: orderData.customerName,
        customer_email: orderData.customerEmail,
        customer_phone: orderData.customerPhone,
        customer_address: orderData.customerAddress || null,
        guardian_status: orderData.guardianStatus || null,
        payment_method: orderData.paymentMethod,
        notes: orderData.notes || null,
        subtotal: orderData.subtotal,
        tax_amount: orderData.taxAmount,
        total_amount: orderData.totalAmount,
        status: 'pending',
        promo_code: orderData.promoCode || null,
        discount_amount: orderData.discountAmount || 0,
        child_name: orderData.childName || null,
        child_age: orderData.childAge || null,
        child_birthdate: orderData.childBirthdate || null,
        child_gender: orderData.childGender || null
      };

      // Use plain insert without .select() to avoid SELECT RLS restrictions for guest users
      const { error: orderError } = await supabase
        .from('orders')
        .insert(orderInsert);

      if (orderError) {
        logger.error(`[${errorId}] Order creation failed`);
        const friendly = orderError.message?.includes('phone')
          ? 'Please enter a valid phone number (at least 7 digits).'
          : orderError.message?.includes('email')
          ? 'Please enter a valid email address.'
          : orderError.message?.includes('name')
          ? 'Please enter a valid full name.'
          : 'An error occurred while placing your order. Please try again.';
        toast({
          variant: "destructive",
          title: "Order Failed",
          description: `${friendly} [${errorId}]`
        });
        setProcessing(false);
        return { success: false };
      }

      // Order created successfully

      if (orderData.promoCodeId && orderData.promoCode) {
        const { data: reserved, error: promoIncError } = await supabase
          .rpc('increment_promo_usage_for_order' as any, { p_order_id: orderId });
        if (promoIncError || !reserved) {
          logger.error(`[${errorId}] Failed to reserve promo usage`);
          toast({
            variant: "destructive",
            title: "Promo quota reached",
            description: `Sorry, this promo has just reached its limit. [${errorId}]`
          });
          setProcessing(false);
          return { success: false };
        }
      }

      // Create order items - store base product_id so stock trigger can match
      const baseProductIds = [...new Set(orderData.items.map((item) => getBaseProductId(item.product.id)).filter(Boolean))];
      const { data: productsData } = await supabase
        .from('products')
        .select('id, product_id, name')
        .in('product_id', baseProductIds);

      const productByPublicId = new Map((productsData || []).map((product) => [product.product_id, product]));
      const productDbIds = (productsData || []).map((product) => product.id);
      let variantsData: any[] = [];

      if (productDbIds.length > 0) {
        const { data: fetchedVariants } = await supabase
          .from('product_variants')
          .select('id, product_id, name, price')
          .in('product_id', productDbIds);
        variantsData = fetchedVariants || [];
      }

      const variantsByProductDbId = new Map<string, any[]>();
      for (const variant of variantsData) {
        const existing = variantsByProductDbId.get(variant.product_id) || [];
        existing.push(variant);
        variantsByProductDbId.set(variant.product_id, existing);
      }

      const orderItems = orderData.items.map(item => {
        const baseId = getBaseProductId(item.product.id);
        const variantId = getVariantIdFromProductId(item.product.id);
        const product = productByPublicId.get(baseId);
        const variants = product ? variantsByProductDbId.get(product.id) || [] : [];
        const matchedVariant = variantId
          ? variants.find((variant) => variant.id === variantId)
          : null;

        return {
          order_id: orderId,
          product_id: item.product.id,
          product_name: product?.name || item.product.name,
          product_price: item.product.price,
          quantity: item.quantity,
          session_name: null,
          installment_plan_name: matchedVariant?.name || (!variantId ? 'Pembayaran Lunas' : null),
        };
      });

      // Creating order items

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) {
        logger.error(`[${errorId}] Order items creation failed`);
        toast({
          variant: "destructive",
          title: "Order Item Failed",
          description: `An error occurred while saving order items. Please try again. [${errorId}]`
        });
        setProcessing(false);
        return { success: false };
      }

      // Order items created successfully

      // Assign a sequential 3-digit unique verification code (001-999, cycling).
      // This adds the code to the order total and (via payment setup) to the first payment only.
      const { error: uniqueCodeError } = await supabase
        .rpc('assign_order_unique_code' as any, { p_order_id: orderId });

      if (uniqueCodeError) {
        logger.error(`[${errorId}] Unique code assignment failed (non-blocking): ${uniqueCodeError.message}`);
      }

      // Set up per-division payments (first division paid, remaining unpaid).
      // Non-variant items become a single fully-paid payment.
      const { error: paymentsSetupError } = await supabase
        .rpc('setup_order_payments_for_order' as any, { p_order_id: orderId });

      if (paymentsSetupError) {
        logger.error(`[${errorId}] Payment division setup failed (non-blocking): ${paymentsSetupError.message}`);
      }

      // Deduct stock via SECURITY DEFINER RPC (bypasses RLS)
      const { error: stockDeductError } = await supabase
        .rpc('deduct_stock_for_order', { p_order_id: orderId });

      if (stockDeductError) {
        logger.error(`[${errorId}] Stock deduction failed: ${stockDeductError.message}`);
      }

      // Auto-create MDR expense via SECURITY DEFINER RPC (bypasses RLS)
      try {
        await supabase.rpc('create_mdr_expense_for_order' as any, { p_order_id: orderId });
      } catch (mdrError) {
        logger.error(`[${errorId}] MDR expense creation failed (non-blocking):`, mdrError);
      }

      // Increment promo code usage count if promo was applied
      // Promo code usage is now validated and incremented BEFORE order creation to strictly enforce quota.
      // No action needed here.


      // Store selected payment method in localStorage for order details page
      localStorage.setItem('selectedPaymentMethodId', orderData.paymentMethod);

      toast({
        title: "Order Successful",
        description: `Your order has been placed successfully! Order ID: ${orderId.slice(0, 8)}`
      });

      // Retrieve lookup_token via SECURITY DEFINER RPC (works for guest users too)
      let lookupToken: string | undefined;
      try {
        const { data: token } = await supabase
          .rpc('get_order_lookup_token' as any, { p_order_id: orderId });
        lookupToken = token || undefined;
      } catch {
        logger.error(`[${errorId}] Failed to retrieve lookup token (non-blocking)`);
      }

      // Send order alert emails (fire-and-forget); the lookup token proves this caller placed the order
      if (lookupToken) {
        supabase.functions.invoke('order-alert-email', { body: { orderId, lookupToken } })
          .catch(() => logger.error('Order alert email failed (non-blocking)'));
      }

      setProcessing(false);
      return { success: true, orderId: orderId, lookupToken };
    } catch (error: any) {
      const errorId = `ORD-${Date.now()}`;
      logger.error(`[${errorId}] Unexpected order error`);
      toast({
        variant: "destructive",
        title: "Order Failed",
        description: `An unexpected error occurred. Please try again. [${errorId}]`
      });
      setProcessing(false);
      return { success: false };
    }
  };

  return { processOrder, processing };
};
