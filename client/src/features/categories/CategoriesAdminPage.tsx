import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { Card, Spinner } from '../../components/ui/Card';
import { Textarea } from '../../components/ui/FormControls';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { api, getErrorMessage } from '../../lib/api';
import type { ApiResponse, Category } from '../../types';
import { getLocalized } from '../../utils/format';

export function CategoriesAdminPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState({
    nameEn: '',
    nameAr: '',
    descEn: '',
    descAr: '',
    displayOrder: 0,
    isSeasonal: false,
    isActive: true,
  });

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => (await api.get<ApiResponse<Category[]>>('/categories/admin/all')).data.data,
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: { en: form.nameEn, ar: form.nameAr },
        description: { en: form.descEn, ar: form.descAr },
        displayOrder: Number(form.displayOrder),
        isSeasonal: form.isSeasonal,
        isActive: form.isActive,
      };
      if (editing) {
        return api.patch(`/categories/${editing._id}`, payload);
      }
      return api.post('/categories', payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-categories'] });
      qc.invalidateQueries({ queryKey: ['categories'] });
      toast.success(editing ? 'Category updated' : 'Category created');
      setModalOpen(false);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/categories/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-categories'] });
      toast.success('Category deleted');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const openCreate = () => {
    setEditing(null);
    setForm({ nameEn: '', nameAr: '', descEn: '', descAr: '', displayOrder: 0, isSeasonal: false, isActive: true });
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({
      nameEn: cat.name.en,
      nameAr: cat.name.ar,
      descEn: cat.description?.en || '',
      descAr: cat.description?.ar || '',
      displayOrder: cat.displayOrder,
      isSeasonal: cat.isSeasonal,
      isActive: cat.isActive,
    });
    setModalOpen(true);
  };

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-brown-900">{t('admin.nav.categories')}</h1>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          <span>{t('common.create')}</span>
        </Button>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-beige-100 text-xs text-brown-500">
              <th className="py-2.5 text-start">Order</th>
              <th className="py-2.5 text-start">Name</th>
              <th className="py-2.5 text-start">Products</th>
              <th className="py-2.5 text-start">Seasonal</th>
              <th className="py-2.5 text-start">Status</th>
              <th className="py-2.5 text-end">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige-100">
            {categories.map((cat) => (
              <tr key={cat._id}>
                <td className="py-3 font-medium">{cat.displayOrder}</td>
                <td className="py-3">
                  <div className="font-bold text-brown-900">{getLocalized(cat.name, lang)}</div>
                  <div className="text-xs text-brown-500">{cat.slug}</div>
                </td>
                <td className="py-3">{cat.productCount ?? 0}</td>
                <td className="py-3">{cat.isSeasonal ? 'Yes' : 'No'}</td>
                <td className="py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      cat.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {cat.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="py-3 text-end space-x-2">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="rounded-lg p-1.5 text-brown-600 hover:bg-beige-100 cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Delete this category?')) deleteMutation.mutate(cat._id);
                    }}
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'New Category'}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Name (English)" required value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} />
            <Input label="Name (Arabic)" required value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value })} />
            <Textarea label="Description (English)" rows={2} value={form.descEn} onChange={(e) => setForm({ ...form, descEn: e.target.value })} />
            <Textarea label="Description (Arabic)" rows={2} value={form.descAr} onChange={(e) => setForm({ ...form, descAr: e.target.value })} />
            <Input label="Display Order" type="number" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })} />
          </div>
          <div className="flex gap-6 text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isSeasonal} onChange={(e) => setForm({ ...form, isSeasonal: e.target.checked })} />
              <span>Seasonal</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              <span>Active</span>
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" loading={saveMutation.isPending}>
              {t('common.save')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
