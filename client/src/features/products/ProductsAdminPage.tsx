import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CakeSlice, Pencil, Plus, Search, Trash2, Upload } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { Card, EmptyState, Spinner } from '../../components/ui/Card';
import { Select, Textarea } from '../../components/ui/FormControls';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { api, getErrorMessage } from '../../lib/api';
import type { ApiResponse, Category, MediaAsset, Product } from '../../types';
import { formatCurrency, getLocalized } from '../../utils/format';

export function ProductsAdminPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    nameEn: '',
    nameAr: '',
    shortDescEn: '',
    shortDescAr: '',
    category: '',
    price: 0,
    cost: 0,
    pricingType: 'fixed' as 'fixed' | 'custom_quote',
    isAvailable: true,
    isFeatured: false,
    isBestSeller: false,
    isSeasonal: false,
    isActive: true,
    images: [] as MediaAsset[],
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => (await api.get<ApiResponse<Category[]>>('/categories/admin/all')).data.data,
  });

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['admin-products', search, categoryFilter],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: '200' });
      if (search.trim()) params.set('search', search.trim());
      if (categoryFilter) params.set('category', categoryFilter);
      return (await api.get<ApiResponse<Product[]>>(`/products/admin/all?${params.toString()}`)).data.data;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: { en: form.nameEn, ar: form.nameAr },
        shortDescription: { en: form.shortDescEn, ar: form.shortDescAr },
        category: form.category,
        price: Number(form.price),
        cost: Number(form.cost),
        pricingType: form.pricingType,
        isAvailable: form.isAvailable,
        isFeatured: form.isFeatured,
        isBestSeller: form.isBestSeller,
        isSeasonal: form.isSeasonal,
        isActive: form.isActive,
        images: form.images,
      };
      if (editing) return api.patch(`/products/${editing._id}`, payload);
      return api.post('/products', payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success(editing ? 'Product updated' : 'Product created');
      setModalOpen(false);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/products/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Product deleted');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      nameEn: '',
      nameAr: '',
      shortDescEn: '',
      shortDescAr: '',
      category: categories[0]?._id || '',
      price: 0,
      cost: 0,
      pricingType: 'fixed',
      isAvailable: true,
      isFeatured: false,
      isBestSeller: false,
      isSeasonal: false,
      isActive: true,
      images: [],
    });
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      nameEn: p.name.en,
      nameAr: p.name.ar,
      shortDescEn: p.shortDescription?.en || '',
      shortDescAr: p.shortDescription?.ar || '',
      category: typeof p.category === 'object' ? p.category._id : p.category,
      price: p.price,
      cost: p.cost || 0,
      pricingType: p.pricingType,
      isAvailable: p.isAvailable,
      isFeatured: p.isFeatured,
      isBestSeller: p.isBestSeller,
      isSeasonal: p.isSeasonal,
      isActive: p.isActive,
      images: p.images || [],
    });
    setModalOpen(true);
  };

  const handleUploadImages = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append('images', f));
      const { data } = await api.post<ApiResponse<MediaAsset[]>>('/products/upload-images', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, images: [...prev.images, ...data.data] }));
      toast.success('Images uploaded');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-brown-900">{t('admin.nav.products')}</h1>
        <Button onClick={openCreate} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          <span>{t('common.create')}</span>
        </Button>
      </div>

      <Card className="flex flex-col sm:flex-row gap-3 p-4">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brown-500" />
          <input
            className="w-full rounded-xl border border-beige-200 bg-white ps-9 pe-3 py-2 text-sm"
            placeholder={t('common.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="rounded-xl border border-beige-200 bg-white px-3 py-2 text-sm"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{getLocalized(c.name, lang)}</option>
          ))}
        </select>
      </Card>

      {isLoading ? (
        <Spinner />
      ) : products.length === 0 ? (
        <EmptyState title={t('common.noResults')} />
      ) : (
        <>
          {/* Mobile: Compact Product List */}
          <div className="space-y-2.5 md:hidden">
            {products.map((p) => (
              <Card key={p._id} className="flex items-center gap-3 p-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-beige-100">
                  {p.images?.[0]?.url ? (
                    <img src={p.images[0].url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-blush-300">
                      <CakeSlice className="h-5 w-5" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-sm font-bold text-brown-900 truncate">
                    {getLocalized(p.name, lang)}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="font-semibold text-brown-800">
                      {p.pricingType === 'custom_quote' ? 'Custom' : formatCurrency(p.price, lang)}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        p.isAvailable ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {p.isAvailable ? 'Available' : 'Out'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="rounded-lg p-2 text-brown-600 hover:bg-beige-100 cursor-pointer"
                    aria-label={t('common.edit')}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => { if (confirm('Delete product?')) deleteMutation.mutate(p._id); }}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-50 cursor-pointer"
                    aria-label={t('common.delete')}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </Card>
            ))}
          </div>

          {/* Desktop: Full Data Table */}
          <Card className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-beige-100 text-xs text-brown-500">
                  <th className="py-2.5 text-start">Product</th>
                  <th className="py-2.5 text-start">Category</th>
                  <th className="py-2.5 text-start">Price</th>
                  <th className="py-2.5 text-start">Cost</th>
                  <th className="py-2.5 text-start">Status</th>
                  <th className="py-2.5 text-end">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige-100">
                {products.map((p) => (
                  <tr key={p._id}>
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-beige-100">
                          {p.images?.[0]?.url ? (
                            <img src={p.images[0].url} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-blush-300">
                              <CakeSlice className="h-4 w-4" />
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-brown-900">{getLocalized(p.name, lang)}</div>
                          <div className="flex gap-1 mt-0.5">
                            {p.isFeatured && <span className="text-[10px] bg-blush-100 text-blush-500 rounded px-1.5">Featured</span>}
                            {p.isSeasonal && <span className="text-[10px] bg-brown-800 text-white rounded px-1.5">Seasonal</span>}
                            {p.needsConfirmation && <span className="text-[10px] bg-amber-100 text-amber-800 rounded px-1.5">Pending Confirm</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-xs text-brown-600">
                      {typeof p.category === 'object' ? getLocalized(p.category.name, lang) : '—'}
                    </td>
                    <td className="py-3 font-semibold whitespace-nowrap">
                      {p.pricingType === 'custom_quote' ? 'Custom' : formatCurrency(p.price, lang)}
                    </td>
                    <td className="py-3 text-brown-500 whitespace-nowrap">{formatCurrency(p.cost || 0, lang)}</td>
                    <td className="py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${p.isAvailable ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                        {p.isAvailable ? 'Available' : 'Out'}
                      </span>
                    </td>
                    <td className="py-3 text-end space-x-1">
                      <button type="button" onClick={() => openEdit(p)} className="rounded-lg p-1.5 text-brown-600 hover:bg-beige-100 cursor-pointer">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => { if (confirm('Delete product?')) deleteMutation.mutate(p._id); }}
                        className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Product' : 'New Product'}>
        <form onSubmit={(e) => { e.preventDefault(); saveMutation.mutate(); }} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Name (English)" required value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} />
            <Input label="Name (Arabic)" required value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value })} />
            <Textarea label="Short Description (EN)" rows={2} value={form.shortDescEn} onChange={(e) => setForm({ ...form, shortDescEn: e.target.value })} />
            <Textarea label="Short Description (AR)" rows={2} value={form.shortDescAr} onChange={(e) => setForm({ ...form, shortDescAr: e.target.value })} />
            <Select label="Category" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {categories.map((c) => <option key={c._id} value={c._id}>{getLocalized(c.name, lang)}</option>)}
            </Select>
            <Select label="Pricing Type" value={form.pricingType} onChange={(e) => setForm({ ...form, pricingType: e.target.value as 'fixed' | 'custom_quote' })}>
              <option value="fixed">Fixed Price</option>
              <option value="custom_quote">Custom Quote</option>
            </Select>
            <Input label="Selling Price (EGP)" type="number" min={0} step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
            <Input label="Product Cost (EGP)" type="number" min={0} step="0.01" hint="Used in profit snapshot (do not double-count in expenses)" value={form.cost} onChange={(e) => setForm({ ...form, cost: Number(e.target.value) })} />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-brown-800">Product Images</label>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-beige-300 bg-beige-50 px-3 py-2 text-xs font-semibold hover:bg-beige-100">
              <Upload className="h-4 w-4" />
              <span>{uploading ? 'Uploading...' : 'Upload Images'}</span>
              <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleUploadImages(e.target.files)} />
            </label>
            <div className="flex flex-wrap gap-2">
              {form.images.map((img, i) => (
                <div key={img.publicId} className="relative h-16 w-16 rounded-xl overflow-hidden border border-beige-200">
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, images: prev.images.filter((_, idx) => idx !== i) }))}
                    className="absolute top-0.5 end-0.5 rounded-full bg-red-600 text-white text-[10px] px-1"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-sm">
            {([
              ['isAvailable', 'Available'],
              ['isFeatured', 'Featured'],
              ['isBestSeller', 'Best Seller'],
              ['isSeasonal', 'Seasonal'],
              ['isActive', 'Active'],
            ] as const).map(([key, label]) => (
              <label key={key} className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>{t('common.cancel')}</Button>
            <Button type="submit" loading={saveMutation.isPending}>{t('common.save')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
