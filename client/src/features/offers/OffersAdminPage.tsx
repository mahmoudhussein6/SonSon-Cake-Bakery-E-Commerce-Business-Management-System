import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { Card, Spinner } from '../../components/ui/Card';
import { Select, Textarea } from '../../components/ui/FormControls';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { api, getErrorMessage } from '../../lib/api';
import type { ApiResponse, Offer } from '../../types';
import { formatDate, getLocalized } from '../../utils/format';

export function OffersAdminPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    titleEn: '',
    titleAr: '',
    descEn: '',
    descAr: '',
    code: '',
    type: 'seasonal' as Offer['type'],
    discountValue: 0,
    minOrderAmount: 0,
    startDate: '',
    endDate: '',
    isActive: true,
  });

  const { data: offers = [], isLoading } = useQuery({
    queryKey: ['admin-offers'],
    queryFn: async () => (await api.get<ApiResponse<Offer[]>>('/offers/admin/all')).data.data,
  });

  const saveMutation = useMutation({
    mutationFn: () =>
      api.post('/offers', {
        title: { en: form.titleEn, ar: form.titleAr },
        description: { en: form.descEn, ar: form.descAr },
        code: form.code.trim() || undefined,
        type: form.type,
        discountValue: Number(form.discountValue || 0),
        minOrderAmount: Number(form.minOrderAmount || 0),
        startDate: form.startDate,
        endDate: form.endDate,
        isActive: form.isActive,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-offers'] });
      qc.invalidateQueries({ queryKey: ['offers'] });
      toast.success('Offer created');
      setModalOpen(false);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.patch(`/offers/${id}`, { isActive }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-offers'] });
      qc.invalidateQueries({ queryKey: ['offers'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/offers/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-offers'] });
      toast.success('Offer deleted');
    },
  });

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-brown-900">{t('admin.nav.offers')}</h1>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          <span>{t('common.create')}</span>
        </Button>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-beige-100 text-xs text-brown-500">
              <th className="py-2.5 text-start">Title</th>
              <th className="py-2.5 text-start">Code</th>
              <th className="py-2.5 text-start">Type</th>
              <th className="py-2.5 text-start">Validity</th>
              <th className="py-2.5 text-start">Status</th>
              <th className="py-2.5 text-end">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige-100">
            {offers.map((offer) => (
              <tr key={offer._id}>
                <td className="py-3 font-bold text-brown-900">{getLocalized(offer.title, lang)}</td>
                <td className="py-3 font-mono text-xs">{offer.code || '—'}</td>
                <td className="py-3 capitalize text-xs">{offer.type.replace('_', ' ')}</td>
                <td className="py-3 text-xs text-brown-500">
                  {formatDate(offer.startDate)} → {formatDate(offer.endDate)}
                </td>
                <td className="py-3">
                  <button
                    type="button"
                    onClick={() => toggleMutation.mutate({ id: offer._id, isActive: !offer.isActive })}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold cursor-pointer ${
                      offer.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {offer.isActive ? 'Active' : 'Paused'}
                  </button>
                </td>
                <td className="py-3 text-end">
                  <button
                    type="button"
                    onClick={() => { if (confirm('Delete offer?')) deleteMutation.mutate(offer._id); }}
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Offer">
        <form onSubmit={(e) => { e.preventDefault(); saveMutation.mutate(); }} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Title (EN)" required value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} />
            <Input label="Title (AR)" required value={form.titleAr} onChange={(e) => setForm({ ...form, titleAr: e.target.value })} />
            <Textarea label="Description (EN)" rows={2} value={form.descEn} onChange={(e) => setForm({ ...form, descEn: e.target.value })} />
            <Textarea label="Description (AR)" rows={2} value={form.descAr} onChange={(e) => setForm({ ...form, descAr: e.target.value })} />
            <Input label="Promo Code (Optional)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} />
            <Select label="Offer Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as Offer['type'] })}>
              <option value="seasonal">Seasonal</option>
              <option value="fixed_discount">Fixed Discount (EGP)</option>
              <option value="percentage_discount">Percentage Discount (%)</option>
              <option value="bundle">Bundle</option>
            </Select>
            <Input label="Discount Value" type="number" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })} />
            <Input label="Min Order Amount (EGP)" type="number" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })} />
            <Input label="Start Date" type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            <Input label="End Date" type="date" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saveMutation.isPending}>Save Offer</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
