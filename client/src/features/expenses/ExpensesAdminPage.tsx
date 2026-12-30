import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { CollapsibleSection } from '../../components/admin/CollapsibleSection';
import { Button } from '../../components/ui/Button';
import { Card, EmptyState, Spinner } from '../../components/ui/Card';
import { Select, Textarea } from '../../components/ui/FormControls';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { api, getErrorMessage } from '../../lib/api';
import type { ApiResponse, Expense } from '../../types';
import { formatCurrency, formatDate } from '../../utils/format';

export function ExpensesAdminPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'packaging' as Expense['category'],
    amount: 0,
    date: new Date().toISOString().slice(0, 10),
    description: '',
    orderNumber: '',
  });

  const { data: resData, isLoading } = useQuery({
    queryKey: ['admin-expenses'],
    queryFn: async () => (await api.get<ApiResponse<Expense[]>>('/expenses?limit=100')).data,
  });

  const expenses = resData?.data || [];
  const totalAmount = Number((resData?.meta?.summary as { totalAmount?: number } | undefined)?.totalAmount || 0);

  const createMutation = useMutation({
    mutationFn: () =>
      api.post('/expenses', {
        ...form,
        amount: Number(form.amount),
        orderNumber: form.orderNumber.trim() || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-expenses'] });
      qc.invalidateQueries({ queryKey: ['dashboard-overview'] });
      toast.success('Expense recorded');
      setModalOpen(false);
      setForm({ title: '', category: 'packaging', amount: 0, date: new Date().toISOString().slice(0, 10), description: '', orderNumber: '' });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/expenses/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-expenses'] });
      toast.success('Expense deleted');
    },
  });

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-brown-900">{t('admin.nav.expenses')}</h1>
          <p className="text-xs text-amber-800 mt-0.5">
            Note: Do not record product raw-material costs here if already included in product cost snapshots.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          <span>Add Expense</span>
        </Button>
      </div>

      <Card className="bg-blush-50 border-blush-200 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
        <span className="text-sm font-semibold text-brown-700">Total Recorded Operating Expenses</span>
        <span className="text-2xl font-extrabold text-brown-900">{formatCurrency(totalAmount, lang)}</span>
      </Card>

      {expenses.length === 0 ? (
        <EmptyState title={t('common.noResults')} />
      ) : (
        <>
          {/* Mobile: Expandable Expense List */}
          <div className="space-y-2.5 md:hidden">
            {expenses.map((exp) => (
              <CollapsibleSection
                key={exp._id}
                defaultOpen={false}
                title={
                  <div className="flex items-center justify-between gap-2 pe-1">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-brown-900 truncate">{exp.title}</div>
                      <div className="text-[11px] font-medium text-brown-500 capitalize">
                        {exp.category} • {formatDate(exp.date)}
                      </div>
                    </div>
                    <span className="text-sm font-extrabold text-brown-900 shrink-0">
                      {formatCurrency(exp.amount, lang)}
                    </span>
                  </div>
                }
              >
                <div className="space-y-2 text-xs text-brown-600">
                  {exp.orderNumber && (
                    <div>
                      <span className="font-semibold text-brown-800">Order Ref:</span>{' '}
                      <span className="font-mono">{exp.orderNumber}</span>
                    </div>
                  )}
                  {exp.description ? (
                    <p className="leading-relaxed">{exp.description}</p>
                  ) : (
                    <p className="italic text-brown-400">No notes recorded.</p>
                  )}
                  <div className="pt-1 flex justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="border-red-200 text-red-600 hover:bg-red-50"
                      onClick={() => { if (confirm('Delete expense?')) deleteMutation.mutate(exp._id); }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{t('common.delete')}</span>
                    </Button>
                  </div>
                </div>
              </CollapsibleSection>
            ))}
          </div>

          {/* Desktop: Data Table */}
          <Card className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-beige-100 text-xs text-brown-500">
                  <th className="py-2.5 text-start">Title</th>
                  <th className="py-2.5 text-start">Category</th>
                  <th className="py-2.5 text-start">Amount</th>
                  <th className="py-2.5 text-start">Order Ref</th>
                  <th className="py-2.5 text-start">Date</th>
                  <th className="py-2.5 text-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige-100">
                {expenses.map((exp) => (
                  <tr key={exp._id}>
                    <td className="py-3">
                      <div className="font-bold text-brown-900">{exp.title}</div>
                      {exp.description && <div className="text-xs text-brown-500 line-clamp-1">{exp.description}</div>}
                    </td>
                    <td className="py-3 capitalize text-xs">{exp.category}</td>
                    <td className="py-3 font-semibold whitespace-nowrap">{formatCurrency(exp.amount, lang)}</td>
                    <td className="py-3 text-xs font-mono">{exp.orderNumber || '—'}</td>
                    <td className="py-3 text-xs text-brown-500 whitespace-nowrap">{formatDate(exp.date)}</td>
                    <td className="py-3 text-end">
                      <button
                        type="button"
                        onClick={() => { if (confirm('Delete expense?')) deleteMutation.mutate(exp._id); }}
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record Operating Expense">
        <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(); }} className="space-y-4">
          <Input label="Expense Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Expense['category'] })}>
              <option value="packaging">Packaging</option>
              <option value="delivery">Delivery</option>
              <option value="electricity">Electricity</option>
              <option value="other">Other</option>
            </Select>
            <Input label="Amount (EGP)" type="number" min={0.01} step="0.01" required value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
            <Input label="Date" type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            <Input label="Order Reference (Optional)" placeholder="SON-..." value={form.orderNumber} onChange={(e) => setForm({ ...form, orderNumber: e.target.value })} />
          </div>
          <Textarea label="Description" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={createMutation.isPending}>Save Expense</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
