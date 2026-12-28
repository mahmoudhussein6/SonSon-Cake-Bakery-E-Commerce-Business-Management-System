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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-brown-900">{t('admin.nav.expenses')}</h1>
          <p className="text-xs text-amber-800 mt-0.5">
            Note: Do not record product raw-material costs here if already included in product cost snapshots.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          <span>Add Expense</span>
        </Button>
      </div>

      <Card className="bg-blush-50 border-blush-200 flex items-center justify-between">
        <span className="text-sm font-semibold text-brown-700">Total Recorded Operating Expenses</span>
        <span className="text-2xl font-extrabold text-brown-900">{formatCurrency(totalAmount, lang)}</span>
      </Card>

      <Card className="overflow-x-auto">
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
                <td className="py-3 font-bold text-brown-900">{exp.title}</td>
                <td className="py-3 capitalize text-xs">{exp.category}</td>
                <td className="py-3 font-semibold">{formatCurrency(exp.amount, lang)}</td>
                <td className="py-3 text-xs font-mono">{exp.orderNumber || '—'}</td>
                <td className="py-3 text-xs text-brown-500">{formatDate(exp.date)}</td>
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
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={createMutation.isPending}>Save Expense</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
