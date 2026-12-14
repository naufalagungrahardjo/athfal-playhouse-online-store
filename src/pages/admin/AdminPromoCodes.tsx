import { useState, useEffect } from 'react';
import { csvCell } from "@/lib/csvSafe";
import { useToast } from "@/hooks/use-toast";
import { usePromoCodes } from '@/hooks/usePromoCodes';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { PlusCircle, Pencil, Trash2, Calendar, Download } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { logAdminAction } from "@/utils/logAdminAction";
import { useCategories } from "@/hooks/useCategories";
import { useCart } from "@/contexts/CartContext";

type PromoCode = {
  id: string;
  code: string;
  discount_percentage: number;
  discount_type: string;
  discount_amount: number;
  description: string | null;
  is_active: boolean;
  valid_from: string | null;
  valid_until: string | null;
  usage_limit: number | null;
  usage_count: number;
  applies_to: string;
  applicable_product_ids: string[];
  applicable_category_slugs: string[];
};

const AdminPromoCodes = () => {
  const { promoCodes, loading, savePromoCode, deletePromoCode } = usePromoCodes();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentPromo, setCurrentPromo] = useState<PromoCode | null>(null);
  const [formData, setFormData] = useState({
    code: '',
    discount_percentage: 10,
    discount_type: 'percentage' as string,
    discount_amount: 0,
    description: '',
    is_active: true,
    valid_from: '',
    valid_until: '',
    usage_limit: null as number | null,
    usage_count: 0,
    applies_to: 'all' as string,
    applicable_product_ids: [] as string[],
    applicable_category_slugs: [] as string[],
  });
  const { toast } = useToast();
  const { user } = useAuth();
  const canManagePromos = user?.role === 'super_admin';
  const { categories } = useCategories();
  const { products } = useCart();


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    
    setFormData({
      ...formData,
      [name]: type === 'number' ? parseInt(value) : value
    });
  };

  const handleSwitchChange = (checked: boolean) => {
    setFormData({
      ...formData,
      is_active: checked
    });
  };

  const resetForm = () => {
    setFormData({
      code: '',
      discount_percentage: 10,
      discount_type: 'percentage',
      discount_amount: 0,
      description: '',
      is_active: true,
      valid_from: '',
      valid_until: '',
      usage_limit: null as number | null,
      usage_count: 0,
      applies_to: 'all',
      applicable_product_ids: [],
      applicable_category_slugs: [],
    });
    setCurrentPromo(null);
  };

  const handleOpenDialog = (promo?: PromoCode) => {
    if (!canManagePromos) return;
    if (promo) {
      setCurrentPromo(promo);
      setFormData({
        code: promo.code,
        discount_percentage: promo.discount_percentage,
        discount_type: promo.discount_type || 'percentage',
        discount_amount: promo.discount_amount || 0,
        description: promo.description || '',
        is_active: promo.is_active,
        valid_from: promo.valid_from ? new Date(promo.valid_from).toISOString().split('T')[0] : '',
        valid_until: promo.valid_until ? new Date(promo.valid_until).toISOString().split('T')[0] : '',
        usage_limit: promo.usage_limit,
        usage_count: promo.usage_count,
        applies_to: promo.applies_to || 'all',
        applicable_product_ids: promo.applicable_product_ids || [],
        applicable_category_slugs: promo.applicable_category_slugs || [],
      });
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    resetForm();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManagePromos) return;
    
    try {
      const promoData = {
        ...formData,
        id: currentPromo?.id
      };
      
      await savePromoCode(promoData);
      
      await logAdminAction({
        user,
        action: currentPromo 
          ? `Updated promo code (id: ${currentPromo.id}, code: ${formData.code})`
          : `Created new promo code (code: ${formData.code})`,
      });
      
      handleCloseDialog();
    } catch (error: any) {
      // Error handling is done in the hook
      console.error('Error in handleSubmit:', error);
    }
  };

  const handleDeletePromo = async (id: string) => {
    if (!canManagePromos) return;
    if (!confirm("Are you sure you want to delete this promo code?")) return;
    
    try {
      await deletePromoCode(id);
      
      await logAdminAction({
        user,
        action: `Deleted promo code (id: ${id})`,
      });
    } catch (error) {
      // Error handling is done in the hook
      console.error('Error in handleDeletePromo:', error);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getPromoStatus = (promo: PromoCode) => {
    if (!promo.is_active) return { status: 'Inactive', color: 'bg-gray-100 text-gray-800' };
    
    const now = new Date();
    const validFrom = promo.valid_from ? new Date(promo.valid_from) : null;
    const validUntil = promo.valid_until ? new Date(promo.valid_until) : null;
    
    if (validFrom && now < validFrom) {
      return { status: 'Scheduled', color: 'bg-blue-100 text-blue-800' };
    }
    
    if (validUntil && now > validUntil) {
      return { status: 'Expired', color: 'bg-red-100 text-red-800' };
    }
    
    return { status: 'Active', color: 'bg-green-100 text-green-800' };
  };

  const exportPromoCSV = () => {
    const headers = ["Code", "Discount", "Description", "Status", "Usage Count", "Usage Limit", "Valid From", "Valid Until", "Applies To"];
    const rows = promoCodes.map(p => {
      const s = getPromoStatus(p);
      const discount = p.discount_type === 'fixed' ? `Rp${p.discount_amount}` : `${p.discount_percentage}%`;
      return [p.code, discount, p.description || "", s.status, String(p.usage_count), p.usage_limit != null ? String(p.usage_limit) : "∞", formatDate(p.valid_from), formatDate(p.valid_until), p.applies_to];
    });
    const csv = [headers.join(","), ...rows.map(r => r.map(f => csvCell(f)).join(","))].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "promo_codes.csv";
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold">Promo Code Management</h1>
          <p className="text-gray-600">Create and manage discount codes with date ranges</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={exportPromoCSV}>
            <Download size={16} className="mr-1" />
            Export CSV
          </Button>
          <Button 
            onClick={() => handleOpenDialog()} 
            disabled={!canManagePromos}
            className="flex items-center gap-2 bg-athfal-pink hover:bg-athfal-pink/90"
          >
            <PlusCircle size={16} />
            Add New Promo
          </Button>
        </div>
      </div>

      {!canManagePromos && (
        <p className="text-sm text-muted-foreground">Only super admins can create, edit, or delete promo codes.</p>
      )}

      <div className="bg-white rounded-md shadow">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Discount</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Usage</TableHead>
              <TableHead>Valid From</TableHead>
              <TableHead>Valid Until</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-4">Loading...</TableCell>
              </TableRow>
            ) : promoCodes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-4">No promo codes found</TableCell>
              </TableRow>
            ) : (
              promoCodes.map((promo) => {
                const statusInfo = getPromoStatus(promo);
                return (
                  <TableRow key={promo.id}>
                    <TableCell className="font-medium">{promo.code}</TableCell>
                    <TableCell>
                      {promo.discount_type === 'fixed'
                        ? `Rp${(promo.discount_amount || 0).toLocaleString('id-ID')}`
                        : `${promo.discount_percentage}%`}
                    </TableCell>
                    <TableCell>{promo.description || '-'}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.color}`}>
                        {statusInfo.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">
                        {promo.usage_count} / {promo.usage_limit ?? '∞'}
                      </span>
                    </TableCell>
                    <TableCell>{formatDate(promo.valid_from)}</TableCell>
                    <TableCell>{formatDate(promo.valid_until)}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="outline" size="sm" disabled={!canManagePromos} onClick={() => handleOpenDialog(promo)}>
                        <Pencil size={16} className="mr-1" /> Edit
                      </Button>
                      <Button variant="outline" size="sm" disabled={!canManagePromos} className="text-red-500" onClick={() => handleDeletePromo(promo.id)}>
                        <Trash2 size={16} className="mr-1" /> Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              {currentPromo ? 'Edit Promo Code' : 'Create New Promo Code'}
            </DialogTitle>
            <DialogDescription>
              Fill the form below to {currentPromo ? 'update the' : 'create a new'} promo code with date range settings.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="code">Promo Code</Label>
              <Input
                id="code"
                name="code"
                value={formData.code}
                onChange={handleInputChange}
                placeholder="e.g. SUMMER20"
                required
              />
            </div>

            <div className="space-y-3 border rounded-lg p-4">
              <Label className="text-base font-semibold">Discount Type</Label>
              <RadioGroup
                value={formData.discount_type}
                onValueChange={(value) => setFormData({ ...formData, discount_type: value })}
                className="flex flex-col sm:flex-row gap-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="percentage" id="type_percentage" />
                  <Label htmlFor="type_percentage">Percentage (%)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="fixed" id="type_fixed" />
                  <Label htmlFor="type_fixed">Nominal (Rp)</Label>
                </div>
              </RadioGroup>

              {formData.discount_type === 'fixed' ? (
                <div>
                  <Label htmlFor="discount_amount">Nominal Discount (Rp)</Label>
                  <Input
                    id="discount_amount"
                    name="discount_amount"
                    type="number"
                    min="1"
                    value={formData.discount_amount || ''}
                    onChange={(e) => setFormData({ ...formData, discount_amount: e.target.value === '' ? 0 : Number(e.target.value) })}
                    placeholder="e.g. 100000"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    For products with price divisions, this amount is deducted from the first payment only.
                  </p>
                </div>
              ) : (
                <div>
                  <Label htmlFor="discount_percentage">Discount Percentage</Label>
                  <Input
                    id="discount_percentage"
                    name="discount_percentage"
                    type="number"
                    min="1"
                    max="100"
                    value={formData.discount_percentage}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              )}
            </div>
            
            <div>
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe what this promo is for"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="valid_from">Valid From</Label>
                <Input
                  id="valid_from"
                  name="valid_from"
                  type="date"
                  value={formData.valid_from}
                  onChange={handleInputChange}
                />
                <p className="text-xs text-gray-500 mt-1">Leave empty for immediate activation</p>
              </div>
              
              <div>
                <Label htmlFor="valid_until">Valid Until</Label>
                <Input
                  id="valid_until"
                  name="valid_until"
                  type="date"
                  value={formData.valid_until}
                  onChange={handleInputChange}
                />
                <p className="text-xs text-gray-500 mt-1">Leave empty for no expiration</p>
              </div>
            </div>
            
            <div>
              <Label htmlFor="usage_limit">Usage Quota</Label>
              <Input
                id="usage_limit"
                name="usage_limit"
                type="number"
                min="0"
                value={formData.usage_limit ?? ''}
                onChange={(e) => setFormData({...formData, usage_limit: e.target.value === '' ? null : Number(e.target.value)})}
                placeholder="Leave empty for unlimited uses"
              />
              <p className="text-xs text-gray-500 mt-1">
                Maximum number of times this code can be used. Currently used: {currentPromo?.usage_count || 0} times
              </p>
            </div>
            
            {/* Applicability Section */}
            <div className="space-y-3 border rounded-lg p-4">
              <Label className="text-base font-semibold">Applies To</Label>
              <RadioGroup
                value={formData.applies_to}
                onValueChange={(value) => setFormData({ ...formData, applies_to: value, applicable_product_ids: [], applicable_category_slugs: [] })}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="all" id="applies_all" />
                  <Label htmlFor="applies_all">All Products & Categories</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="specific_products" id="applies_products" />
                  <Label htmlFor="applies_products">Specific Products Only</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="specific_categories" id="applies_categories" />
                  <Label htmlFor="applies_categories">Specific Categories Only</Label>
                </div>
              </RadioGroup>

              {formData.applies_to === 'specific_products' && (
                <div className="mt-3 space-y-2 max-h-48 overflow-y-auto border rounded p-3">
                  <p className="text-sm text-muted-foreground mb-2">Select products this promo applies to:</p>
                  {products.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No products found</p>
                  ) : (
                    products.map((product) => (
                      <div key={product.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`product-${product.id}`}
                          checked={formData.applicable_product_ids.includes(product.id)}
                          onCheckedChange={(checked) => {
                            setFormData(prev => ({
                              ...prev,
                              applicable_product_ids: checked
                                ? [...prev.applicable_product_ids, product.id]
                                : prev.applicable_product_ids.filter(id => id !== product.id)
                            }));
                          }}
                        />
                        <Label htmlFor={`product-${product.id}`} className="text-sm font-normal">
                          {product.name}
                        </Label>
                      </div>
                    ))
                  )}
                </div>
              )}

              {formData.applies_to === 'specific_categories' && (
                <div className="mt-3 space-y-2 max-h-48 overflow-y-auto border rounded p-3">
                  <p className="text-sm text-muted-foreground mb-2">Select categories this promo applies to:</p>
                  {categories.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No categories found</p>
                  ) : (
                    categories.map((category) => (
                      <div key={category.slug} className="flex items-center space-x-2">
                        <Checkbox
                          id={`category-${category.slug}`}
                          checked={formData.applicable_category_slugs.includes(category.slug)}
                          onCheckedChange={(checked) => {
                            setFormData(prev => ({
                              ...prev,
                              applicable_category_slugs: checked
                                ? [...prev.applicable_category_slugs, category.slug]
                                : prev.applicable_category_slugs.filter(s => s !== category.slug)
                            }));
                          }}
                        />
                        <Label htmlFor={`category-${category.slug}`} className="text-sm font-normal">
                          {category.title}
                        </Label>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={handleSwitchChange}
              />
              <Label htmlFor="is_active">Active</Label>
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button type="submit" className="bg-athfal-pink hover:bg-athfal-pink/90">
                {currentPromo ? 'Update' : 'Create'} Promo Code
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminPromoCodes;
