import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/contexts/CartContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Trash2, Plus, Minus, ShoppingCart, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from "@/integrations/supabase/client";
import { getVariantIdFromProductId } from '@/lib/orderItemMetadata';
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

// Format currency
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
};

type PromoCode = {
  id: string;
  code: string;
  discount_percentage: number;
  discount_type?: string;
  discount_amount?: number;
  description: string | null;
  is_active: boolean;
  valid_from: string | null;
  valid_until: string | null;
  applies_to?: string;
  applicable_product_ids?: string[];
  applicable_category_slugs?: string[];
};

// Extract base product ID from composite cart ID (e.g., "PROD1__variant_xxx" -> "PROD1")
const getBaseProductId = (cartId: string) => cartId.split('__')[0];

const CartPage = () => {
  const { items, removeItem, updateQuantity, clearCart, getSubtotal, getTaxAmount, getTotal, refreshCartStock } = useCart();
  const { language } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [couponCode, setCouponCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [isCheckingPromo, setIsCheckingPromo] = useState(false);
  // Remaining purchasable quota per variant id (null/absent = unlimited)
  const [variantRemaining, setVariantRemaining] = useState<Record<string, number>>({});

  // Refresh product stock & sold-out status on mount
  useEffect(() => {
    refreshCartStock();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch per-variant quota for items in the cart so quantities can be capped here
  useEffect(() => {
    const variantIds = [
      ...new Set(
        items
          .map((item) => getVariantIdFromProductId(item.product.id))
          .filter((id): id is string => !!id)
      ),
    ];
    if (variantIds.length === 0) {
      setVariantRemaining({});
      return;
    }
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from('product_variants')
        .select('id, quota_limit, quota_sold')
        .in('id', variantIds);
      if (cancelled || !data) return;
      const map: Record<string, number> = {};
      data.forEach((v: any) => {
        if (v.quota_limit !== null && v.quota_limit !== undefined) {
          map[v.id] = Math.max(0, v.quota_limit - (v.quota_sold ?? 0));
        }
      });
      setVariantRemaining(map);
      // Clamp any cart item that already exceeds its variant's remaining quota
      items.forEach((item) => {
        const variantId = getVariantIdFromProductId(item.product.id);
        if (variantId && variantId in map && item.quantity > map[variantId]) {
          updateQuantity(item.product.id, Math.max(1, map[variantId]));
        }
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [items]);

  // Effective max quantity for an item: min of main stock and remaining variant quota
  const getEffectiveMax = (cartId: string, maxStock: number) => {
    const variantId = getVariantIdFromProductId(cartId);
    if (variantId && variantId in variantRemaining) {
      return Math.min(maxStock, variantRemaining[variantId]);
    }
    return maxStock;
  };

  // Calculate aggregate quantity for a base product across all variants in the cart
  const getAggregateQuantity = (cartId: string, excludeId?: string) => {
    const baseId = getBaseProductId(cartId);
    return items.reduce((total, item) => {
      if (excludeId && item.product.id === excludeId) return total;
      if (getBaseProductId(item.product.id) === baseId) {
        return total + item.quantity;
      }
      return total;
    }, 0);
  };

  const handleIncreaseQuantity = (productId: string, currentQuantity: number, maxStock: number) => {
    const aggregateQty = getAggregateQuantity(productId);
    const fullProductName = items.find(item => item.product.id === productId)?.product.name || 'this product';
    // Extract base product name (remove variant part after " - ")
    const productName = fullProductName.split(' - ')[0];
    const variantId = getVariantIdFromProductId(productId);
    // Enforce per-variant quota limit first
    if (variantId && variantId in variantRemaining && currentQuantity >= variantRemaining[variantId]) {
      const variantLabel = fullProductName.split(' - ').slice(1).join(' - ') || fullProductName;
      toast({
        variant: 'destructive',
        title: language === 'id' ? 'Kuota tidak cukup' : 'Insufficient quota',
        description: language === 'id'
          ? `Hanya tersisa ${variantRemaining[variantId]} untuk "${variantLabel}", silakan sesuaikan keranjang Anda.`
          : `Only ${variantRemaining[variantId]} left for "${variantLabel}", please adjust your cart.`
      });
      return;
    }
    if (aggregateQty >= maxStock) {
      toast({
        variant: 'destructive',
        title: language === 'id' ? 'Stok tidak cukup' : 'Insufficient stock',
        description: language === 'id'
          ? `Hanya ada ${maxStock} stok tersisa untuk ${productName}, silakan sesuaikan keranjang Anda sebelum melanjutkan pembayaran`
          : `There are only ${maxStock} stock available left for ${productName}, please adjust your cart before proceeding check out`
      });
      return;
    }
    updateQuantity(productId, currentQuantity + 1);
  };

  const handleDecreaseQuantity = (productId: string, currentQuantity: number) => {
    if (currentQuantity > 1) {
      updateQuantity(productId, currentQuantity - 1);
    }
  };

  const handleRemoveItem = (productId: string) => {
    removeItem(productId);
  };

  const handleClearCart = () => {
    clearCart();
    setAppliedPromo(null);
    // Clear stored promo when cart is cleared
    localStorage.removeItem('appliedPromo');
  };

  // Check if any cart item is sold out (either by stock or admin toggle)
  const hasSoldOutItems = items.some(item => item.product.is_sold_out || item.product.stock <= 0);
  // Check if any cart item is hidden by admin
  const hasHiddenItems = items.some(item => item.product.is_hidden);
  // Combined: any unavailable items
  const hasUnavailableItems = hasSoldOutItems || hasHiddenItems;
  // Check if any item exceeds available stock
  const hasOverStockItems = items.some(item => {
    const eff = item.product.is_sold_out ? 0 : item.product.stock;
    return item.quantity > eff && eff > 0;
  });

  const playspaceCount = items.filter(i => i.product.category === 'playspace').length;
  const hasMixedPlayspace = playspaceCount > 0 && playspaceCount < items.length;
  const [showPlayspaceDialog, setShowPlayspaceDialog] = useState(false);

  const handleCheckout = async () => {
    if (items.length === 0) return;

    if (hasMixedPlayspace) {
      setShowPlayspaceDialog(true);
      return;
    }

    // Block checkout if any item is unavailable (sold out or hidden)
    if (hasUnavailableItems) {
      toast({
        variant: 'destructive',
        title: language === 'id' ? 'Produk tidak tersedia' : 'Product unavailable',
        description: language === 'id' 
          ? 'Beberapa produk di keranjang Anda sudah tidak tersedia. Silakan hapus terlebih dahulu sebelum melanjutkan checkout.'
          : 'Some products in your cart are no longer available. Please remove them before proceeding to checkout.'
      });
      return;
    }

    // Validate stock from database before proceeding
    const baseProductIds = [...new Set(items.map(item => getBaseProductId(item.product.id)))];
    const { data: freshStock, error: stockError } = await supabase
      .from('products')
      .select('product_id, stock, name, is_sold_out, is_hidden')
      .in('product_id', baseProductIds);

    if (stockError || !freshStock) {
      toast({
        variant: 'destructive',
        title: language === 'id' ? 'Gagal memeriksa stok' : 'Stock check failed',
        description: language === 'id' ? 'Silakan coba lagi.' : 'Please try again.'
      });
      return;
    }

    // Aggregate quantities per base product for stock validation
    const qtyByBase: Record<string, number> = {};
    for (const item of items) {
      const base = getBaseProductId(item.product.id);
      qtyByBase[base] = (qtyByBase[base] || 0) + item.quantity;
    }

    for (const [baseId, totalQty] of Object.entries(qtyByBase)) {
      const fresh = freshStock.find(p => p.product_id === baseId);
      // Block hidden products
      if (fresh?.is_hidden) {
        toast({
          variant: 'destructive',
          title: language === 'id' ? 'Produk tidak tersedia' : 'Product unavailable',
          description: `${fresh.name} ${language === 'id' ? 'saat ini tidak tersedia.' : 'is currently unavailable.'}`
        });
        return;
      }
      const effectiveStock = fresh?.is_sold_out ? 0 : (fresh?.stock ?? 0);
      if (!fresh || effectiveStock <= 0) {
        toast({
          variant: 'destructive',
          title: language === 'id' ? 'Produk habis' : 'Product sold out',
          description: `${fresh?.name || baseId} ${language === 'id' ? 'sudah habis' : 'is sold out'}.`
        });
        return;
      }
      if (totalQty > effectiveStock) {
        toast({
          variant: 'destructive',
          title: language === 'id' ? 'Stok tidak cukup' : 'Insufficient stock',
          description: language === 'id'
            ? `Hanya ada ${effectiveStock} stok tersisa untuk ${fresh.name}, silakan sesuaikan keranjang Anda sebelum melanjutkan pembayaran`
            : `There are only ${effectiveStock} stock available left for ${fresh.name}, please adjust your cart before proceeding check out`
        });
        return;
      }
    }

    // Re-validate applied promo before navigating
    if (appliedPromo) {
      try {
        const { data, error } = await supabase
          .rpc('validate_promo_code', { code_input: appliedPromo.code });
        const promo = data && data.length > 0 ? data[0] : null;

        if (error || !promo || !promo.is_valid) {
          // Invalidate promo and notify user
          setAppliedPromo(null);
          localStorage.removeItem('appliedPromo');
          toast({
            variant: 'destructive',
            title: language === 'id' ? 'Kode promo tidak tersedia' : 'Promo unavailable',
            description: language === 'id' ? 'Kuota promo telah habis atau sudah tidak aktif.' : 'Promo quota reached or inactive.'
          });
          return; // Block navigation
        }
      } catch (e) {
        console.error('Promo revalidation failed before checkout:', e);
        toast({
          variant: 'destructive',
          title: language === 'id' ? 'Gagal memeriksa promo' : 'Failed to validate promo',
          description: language === 'id' ? 'Silakan coba lagi.' : 'Please try again.'
        });
        return;
      }
    }

    // Persist valid promo for checkout
    if (appliedPromo) {
      localStorage.setItem('appliedPromo', JSON.stringify(appliedPromo));
    } else {
      localStorage.removeItem('appliedPromo');
    }

    navigate('/checkout');
  };

  const applyCoupon = async () => {
    if (couponCode.trim() === '') return;

    setIsCheckingPromo(true);
    try {
      const code = couponCode.trim().toUpperCase();
      // Validate promo via RPC
      const { data: rpcData, error } = await supabase
        .rpc('validate_promo_code', { code_input: code });

      if (error || !rpcData || rpcData.length === 0) {
        toast({
          variant: 'destructive',
          title: language === 'id' ? 'Kode promo tidak valid' : 'Invalid promo code',
          description: language === 'id' ? 'Silakan masukkan kode promo yang valid' : 'Please enter a valid promo code'
        });
        return;
      }

      const data = {
        id: rpcData[0].id,
        code: rpcData[0].code,
        discount_percentage: rpcData[0].discount_percentage,
        discount_type: rpcData[0].discount_type || 'percentage',
        discount_amount: rpcData[0].discount_amount || 0,
        description: null,
        is_active: true,
        valid_from: null,
        valid_until: null,
        usage_limit: null,
        usage_count: 0,
        applies_to: rpcData[0].applies_to || 'all',
        applicable_product_ids: rpcData[0].applicable_product_ids || [],
        applicable_category_slugs: rpcData[0].applicable_category_slugs || [],
      };

      // Apply the promo code
      setAppliedPromo(data as PromoCode);
      toast({
        title: language === 'id' ? 'Kode promo diterapkan' : 'Promo code applied',
        description: data.discount_type === 'fixed'
          ? `Rp${(data.discount_amount || 0).toLocaleString('id-ID')} ${language === 'id' ? 'diskon diterapkan' : 'discount applied'}`
          : `${data.discount_percentage}% ${language === 'id' ? 'diskon diterapkan' : 'discount applied'}`
      });
      setCouponCode('');
    } catch (error) {
      console.error('Error applying promo code:', error);
      toast({
        variant: 'destructive',
        title: language === 'id' ? 'Error' : 'Error',
        description: language === 'id' ? 'Terjadi kesalahan saat menerapkan kode promo' : 'An error occurred while applying the promo code'
      });
    } finally {
      setIsCheckingPromo(false);
    }
  };

  // Check if a cart item is eligible for the applied promo
  const isItemEligible = (item: typeof items[0]) => {
    if (!appliedPromo) return false;
    const appliesTo = appliedPromo.applies_to || 'all';
    if (appliesTo === 'all') return true;
    if (appliesTo === 'specific_products') {
      const baseId = getBaseProductId(item.product.id);
      return (appliedPromo.applicable_product_ids || []).includes(baseId);
    }
    if (appliesTo === 'specific_categories') {
      return (appliedPromo.applicable_category_slugs || []).includes(item.product.category);
    }
    return false;
  };

  // Calculate discount amount (only on eligible items)
  const getDiscountAmount = () => {
    if (!appliedPromo) return 0;
    const eligibleSubtotal = items
      .filter(isItemEligible)
      .reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    // Fixed nominal discount: flat amount capped at the eligible subtotal
    if (appliedPromo.discount_type === 'fixed') {
      return Math.min(appliedPromo.discount_amount || 0, eligibleSubtotal);
    }
    return eligibleSubtotal * (appliedPromo.discount_percentage / 100);
  };
  
  // Get discounted subtotal
  const getDiscountedSubtotal = () => {
    return getSubtotal() - getDiscountAmount();
  };
  
  // Get tax on discounted amount
  const getDiscountedTax = () => {
    if (!appliedPromo) return getTaxAmount();
    // Fixed nominal discounts do not scale per-item price, so tax stays on full price
    if (appliedPromo.discount_type === 'fixed') {
      return getTaxAmount();
    }

    return items.reduce((total, item) => {
      const price = isItemEligible(item)
        ? item.product.price * (1 - (appliedPromo.discount_percentage / 100))
        : item.product.price;
      const itemTax = (price * item.quantity) * (item.product.tax / 100);
      return total + itemTax;
    }, 0);
  };
  
  // Get total after discount
  const getDiscountedTotal = () => {
    return getDiscountedSubtotal() + getDiscountedTax();
  };
  
  // Handle removing applied promo
  const removeAppliedPromo = () => {
    setAppliedPromo(null);
    localStorage.removeItem('appliedPromo');
    toast({
      title: language === 'id' ? "Kode promo dihapus" : "Promo code removed",
    });
  };
  
  // DO NOT LOAD APPLIED PROMO AUTOMATICALLY ON MOUNT
  // Only load it if explicitly applied by user during this session
  useEffect(() => {
    // Clear any previously stored promo when component mounts to prevent automatic application
    // Only keep it if user navigates back from checkout
    const currentPath = window.location.pathname;
    if (currentPath === '/cart') {
      // Don't automatically load promo code when accessing cart directly
      // User must manually apply promo codes
    }
  }, []);

  return (
    <div className="min-h-screen">
      <div className="athfal-container py-12">
        <h1 className="text-3xl font-bold text-athfal-pink mb-8">
          {language === 'id' ? 'Keranjang Belanja' : 'Shopping Cart'}
        </h1>

        {items.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-athfal-peach/20 rounded-full h-24 w-24 mx-auto flex items-center justify-center mb-6">
              <ShoppingCart className="h-12 w-12 text-athfal-pink" />
            </div>
            <h2 className="text-2xl font-bold text-gray-700 mb-4">
              {language === 'id' ? 'Keranjang Anda kosong' : 'Your cart is empty'}
            </h2>
            <p className="text-gray-600 mb-8">
              {language === 'id' 
                ? 'Tampaknya Anda belum menambahkan produk apapun ke keranjang.' 
                : 'Looks like you haven\'t added any products to your cart yet.'}
            </p>
            <Link to="/products/pop-up-class">
              <Button className="bg-athfal-pink hover:bg-athfal-pink/80 text-white">
                {language === 'id' ? 'Mulai Belanja' : 'Start Shopping'}
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart items */}
            <div className="lg:col-span-2">
              {hasUnavailableItems && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                  <span className="text-red-600 text-lg">⚠️</span>
                  <div>
                    <p className="font-semibold text-red-700">
                      {language === 'id' ? 'Beberapa produk tidak tersedia' : 'Some products are unavailable'}
                    </p>
                    <p className="text-red-600 text-sm">
                      {language === 'id' 
                        ? 'Hapus produk yang bertanda "SOLD OUT" atau "TIDAK TERSEDIA" dari keranjang sebelum melanjutkan checkout.' 
                        : 'Remove items marked "SOLD OUT" or "UNAVAILABLE" from your cart before proceeding to checkout.'}
                    </p>
                  </div>
                </div>
              )}
              <Card className="bg-white rounded-3xl shadow-md overflow-hidden">
                <CardContent className="p-6">
                  <div className="space-y-6">
                    {items.map((item) => {
                      const isSoldOut = item.product.is_sold_out || item.product.stock <= 0;
                      const isHidden = item.product.is_hidden;
                      const isUnavailable = isSoldOut || isHidden;
                      return (
                      <div key={item.product.id}>
                        <div className={`flex flex-col sm:flex-row items-start gap-4 ${isUnavailable ? 'opacity-60' : ''}`}>
                          {/* Product image */}
                          <div className={`w-full sm:w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 relative ${isUnavailable ? 'grayscale' : ''}`}>
                            <img 
                              src={item.product.image} 
                              alt={item.product.name} 
                              className="w-full h-full object-cover"
                            />
                            {isSoldOut && (
                              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                                <span className="bg-red-600 text-white font-bold px-2 py-1 rounded text-xs">SOLD OUT</span>
                              </div>
                            )}
                            {!isSoldOut && isHidden && (
                              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                                <span className="bg-amber-600 text-white font-bold px-2 py-1 rounded text-xs">
                                  {language === 'id' ? 'TIDAK TERSEDIA' : 'UNAVAILABLE'}
                                </span>
                              </div>
                            )}
                          </div>
                          
                          {/* Product details */}
                          <div className="flex-grow">
                            <div className="flex flex-col sm:flex-row sm:justify-between">
                              <Link to={`/product/${getBaseProductId(item.product.id)}`}>
                                <h3 className="font-semibold text-lg text-athfal-pink hover:text-athfal-pink/80">
                                  {item.product.name}
                                </h3>
                              </Link>
                              
                              <div className="mt-2 sm:mt-0">
                                {isSoldOut ? (
                                  <p className="font-bold text-red-600">SOLD OUT</p>
                                ) : isHidden ? (
                                  <p className="font-bold text-amber-600">
                                    {language === 'id' ? 'TIDAK TERSEDIA' : 'UNAVAILABLE'}
                                  </p>
                                ) : (
                                  <p className="font-bold text-athfal-green">
                                    {formatCurrency(item.product.price * item.quantity)}
                                  </p>
                                )}
                              </div>
                            </div>
                            
                            <p className="text-gray-600 text-sm mt-1 mb-3">
                              {item.product.category === 'pop-up-class' ? 'Pop Up Class' :
                              item.product.category === 'bumi-class' ? 'Bumi Class' :
                              item.product.category === 'tahsin-class' ? 'Tahsin Class' :
                              item.product.category === 'play-kit' ? 'Play Kit' :
                              item.product.category === 'consultation' ? 'Psychological Consultation' :
                              item.product.category === 'playspace' ? 'Play Space' :
                              'Merchandise & Others'}
                            </p>
                            
                            {isUnavailable ? (
                              <div className="flex justify-between items-center">
                                <p className={`text-sm font-medium ${isSoldOut ? 'text-red-600' : 'text-amber-600'}`}>
                                  {isSoldOut
                                    ? (language === 'id' ? 'Produk ini sudah habis' : 'This product is sold out')
                                    : (language === 'id' ? 'Produk ini saat ini tidak tersedia' : 'This product is currently unavailable')
                                  }
                                </p>
                                <Button
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => handleRemoveItem(item.product.id)}
                                  className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  <span className="hidden sm:inline">
                                    {language === 'id' ? 'Hapus' : 'Remove'}
                                  </span>
                                </Button>
                              </div>
                            ) : (
                              <div className="flex justify-between items-center">
                                {/* Quantity selector */}
                                <div className="flex items-center">
                                  <Button
                                    variant="outline" 
                                    size="icon"
                                    onClick={() => handleDecreaseQuantity(item.product.id, item.quantity)}
                                    disabled={item.quantity <= 1}
                                    className="h-8 w-8"
                                  >
                                    <Minus className="h-3 w-3" />
                                  </Button>
                                  <span className="mx-3 w-6 text-center">{item.quantity}</span>
                                  <Button
                                    variant="outline" 
                                    size="icon"
                                    onClick={() => handleIncreaseQuantity(item.product.id, item.quantity, item.product.stock)}
                                    disabled={getEffectiveMax(item.product.id, item.product.stock) <= item.quantity}
                                    className="h-8 w-8"
                                  >
                                    <Plus className="h-3 w-3" />
                                  </Button>
                                </div>
                                
                                {/* Remove button */}
                                <Button
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => handleRemoveItem(item.product.id)}
                                  className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  <span className="hidden sm:inline">
                                    {language === 'id' ? 'Hapus' : 'Remove'}
                                  </span>
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                        <Separator className="mt-6" />
                      </div>
                      );
                    })}
                  </div>

                  <div className="mt-6 flex justify-between">
                    <Button 
                      variant="outline" 
                      onClick={handleClearCart}
                      className="text-red-500 border-red-500 hover:bg-red-50"
                    >
                      {language === 'id' ? 'Kosongkan Keranjang' : 'Clear Cart'}
                    </Button>
                    <Link to="/products">
                      <Button variant="outline">
                        {language === 'id' ? 'Lanjutkan Belanja' : 'Continue Shopping'}
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Order summary */}
            <div className="lg:col-span-1">
              <Card className="bg-white rounded-3xl shadow-md overflow-hidden sticky top-24">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-athfal-pink mb-4">
                    {language === 'id' ? 'Ringkasan Pesanan' : 'Order Summary'}
                  </h3>

                  {/* Coupon code */}
                  <div className="mb-6">
                    {appliedPromo ? (
                      <div className="bg-green-50 border border-green-200 rounded-md p-3 flex justify-between items-center">
                        <div>
                          <div className="flex items-center">
                            <Check size={16} className="text-green-500 mr-2" />
                            <span className="font-medium">{appliedPromo.code}</span>
                          </div>
                          <p className="text-sm text-green-700">
                            {appliedPromo.discount_type === 'fixed'
                              ? `Rp${(appliedPromo.discount_amount || 0).toLocaleString('id-ID')}`
                              : `${appliedPromo.discount_percentage}%`} {language === 'id' ? 'diskon diterapkan' : 'discount applied'}
                          </p>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={removeAppliedPromo}
                          className="text-gray-500 hover:text-red-500"
                        >
                          {language === 'id' ? 'Hapus' : 'Remove'}
                        </Button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Input
                          placeholder={language === 'id' ? 'Kode promo' : 'Promo code'}
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          className="athfal-input"
                        />
                        <Button 
                          onClick={applyCoupon}
                          disabled={!couponCode.trim() || isCheckingPromo}
                          className="bg-athfal-yellow text-black hover:bg-athfal-yellow/80"
                        >
                          {isCheckingPromo ? (
                            language === 'id' ? 'Memeriksa...' : 'Checking...'
                          ) : (
                            language === 'id' ? 'Terapkan' : 'Apply'
                          )}
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Price summary */}
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between">
                      <span className="text-gray-600">{language === 'id' ? 'Subtotal' : 'Subtotal'}</span>
                      <span>{formatCurrency(getSubtotal())}</span>
                    </div>
                    
                    {appliedPromo && (
                      <div className="flex justify-between text-green-600">
                        <span>
                          {language === 'id' ? 'Diskon' : 'Discount'} ({appliedPromo.discount_type === 'fixed'
                            ? `Rp${(appliedPromo.discount_amount || 0).toLocaleString('id-ID')}`
                            : `${appliedPromo.discount_percentage}%`})
                        </span>
                        <span>-{formatCurrency(getDiscountAmount())}</span>
                      </div>
                    )}
                    
                    <Separator className="my-3" />
                    <div className="flex justify-between font-bold">
                      <span>{language === 'id' ? 'Total' : 'Total'}</span>
                      <span className="text-athfal-green">
                        {appliedPromo ? formatCurrency(getDiscountedTotal()) : formatCurrency(getTotal())}
                      </span>
                    </div>
                  </div>

                  {/* Sold out warning */}
                  {hasSoldOutItems && (
                    <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-4">
                      <p className="text-red-600 text-sm font-medium">
                        {language === 'id' 
                          ? 'Beberapa produk di keranjang sudah habis. Hapus terlebih dahulu untuk melanjutkan.'
                          : 'Some products in your cart are sold out. Remove them to proceed.'}
                      </p>
                    </div>
                  )}

                  {/* Checkout button */}
                  <Button 
                    onClick={handleCheckout}
                    className="w-full bg-athfal-pink hover:bg-athfal-pink/80 text-white text-lg py-6"
                    disabled={hasSoldOutItems || hasOverStockItems}
                  >
                    {language === 'id' ? 'Lanjutkan ke Pembayaran' : 'Proceed to Checkout'}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
      <AlertDialog open={showPlayspaceDialog} onOpenChange={setShowPlayspaceDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{language === 'id' ? 'Produk Playspace harus checkout terpisah' : 'Playspace must be checked out separately'}</AlertDialogTitle>
            <AlertDialogDescription>
              {language === 'id'
                ? 'Produk kategori Playspace tidak bisa digabung dengan produk dari kategori lain. Silakan hapus produk Playspace atau produk lainnya dari keranjang terlebih dahulu sebelum melanjutkan checkout.'
                : 'Playspace products cannot be combined with products from other categories. Please remove either the Playspace product or the other products from your cart before checking out.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction>{language === 'id' ? 'Mengerti' : 'Got it'}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default CartPage;
