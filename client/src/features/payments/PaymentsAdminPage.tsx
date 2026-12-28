import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Plus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/ui/Button';
import { Card, Spinner } from '../../components/ui/Card';
import { Select } from '../../components/ui/FormControls';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { api, getErrorMessage } from '../../lib/api';
import type { ApiResponse, Order, PaymentMethod, PaymentRecord } from '../../types';
import { formatCurrency, formatDate } from '../../utils/format';

export function PaymentsAdminPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    orderId: '',
    amount: 0,
    method: 'cash' as PaymentMethod,
    type: 'payment' as 'payment' | 'refund',
    transactionReference: '',
    notes: '',
  });

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ['admin-payments', statusFilter],
    queryFn: async () => {
      const q = statusFilter ? `?verificationStatus=${statusFilter}` : '';
      return (await api.get<ApiResponse<PaymentRecord[]>>(`/payments${q}`)).data.data;
    },
  });

  const { data: orders = [] } = useQuery({
    queryKey: ['orders-for-payment'],
    queryFn: async () => (await api.get<ApiResponse<Order[]>>('/orders/admin/all?limit=100')).data.data,
    enabled: modalOpen,
  });

  const verifyMutation = useMutation({
    mutationFn: ({ id, verificationStatus }: { id: string; verificationStatus: 'verified' | 'rejected' }) =>
      api.patch(`/payments/${id}/verify`, { verificationStatus }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-payments'] });
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      qc.invalidateQueries({ queryKey: ['dashboard-overview'] });
      toast.success('Payment status updated');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      api.post('/payments', {
        ...form,
        amount: Number(form.amount),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-payments'] });
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Payment recorded');
      setModalOpen(false);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-brown-900">{t('admin.nav.payments')}</h1>
          <p className="text-xs text-brown-500">
            Verify electronic payments manually only after confirming actual receipt.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          <span>Record Payment / Refund</span>
        </Button>
      </div>

      <Card className="flex gap-2">
        {['', 'pending_verification', 'verified', 'rejected', 'refunded'].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              statusFilter === s ? 'bg-brown-700 text-white' : 'bg-beige-100 text-brown-700'
            }`}
          >
            {s ? t(`status.${s}`) : 'All'}
          </button>
        ))}
      </Card>

      {isLoading ? (
        <Spinner />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-beige-100 text-xs text-brown-500">
                <th className="py-2.5 text-start">Order #</th>
                <th className="py-2.5 text-start">Type</th>
                <th className="py-2.5 text-start">Method</th>
                <th className="py-2.5 text-start">Amount</th>
                <th className="py-2.5 text-start">Reference</th>
                <th className="py-2.5 text-start">Status</th>
                <th className="py-2.5 text-start">Date</th>
                <th className="py-2.5 text-end">Verify</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige-100">
              {payments.map((p) => (
                <tr key={p._id}>
                  <td className="py-3 font-bold">{p.orderNumber}</td>
                  <td className="py-3 capitalize text-xs">{p.type}</td>
                  <td className="py-3 capitalize text-xs">{p.method.replace('_', ' ')}</td>
                  <td className="py-3 font-semibold">{formatCurrency(p.amount, lang)}</td>
                  <td className="py-3 text-xs font-mono">{p.transactionReference || '—'}</td>
                  <td className="py-3"><StatusBadge status={p.verificationStatus} /></td>
                  <td className="py-3 text-xs text-brown-500">{formatDate(p.paymentDate, true)}</td>
                  <td className="py-3 text-end space-x-1">
                    {p.verificationStatus === 'pending_verification' && (
                      <>
                        <button
                          type="button"
                          onClick={() => verifyMutation.mutate({ id: p._id, verificationStatus: 'verified' })}
                          className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                          title="Verify"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => verifyMutation.mutate({ id: p._id, verificationStatus: 'rejected' })}
                          className="rounded-lg bg-red-50 p-1.5 text-red-600 hover:bg-red-100 cursor-pointer"
                          title="Reject"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record Payment or Refund">
        <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(); }} className="space-y-4">
          <Select label="Order" required value={form.orderId} onChange={(e) => setForm({ ...form, orderId: e.target.value })}>
            <option value="">Select order...</option>
            {orders.map((o) => (
              <option key={o._id} value={o._id}>
                {o.orderNumber} — {o.customerSnapshot.name} (Due: {o.remainingBalance} EGP)
              </option>
            ))}
          </Select>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as 'payment' | 'refund' })}>
              <option value="payment">Payment</option>
              <option value="refund">Refund</option>
            </Select>
            <Select label="Method" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value as PaymentMethod })}>
              <option value="cash">Cash</option>
              <option value="vodafone_cash">Vodafone Cash</option>
              <option value="instapay">InstaPay</option>
            </Select>
            <Input label="Amount (EGP)" type="number" min={0.01} step="0.01" required value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
            <Input label="Transaction Reference" value={form.transactionReference} onChange={(e) => setForm({ ...form, transactionReference: e.target.value })} />
          </div>
          <Input label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={createMutation.isPending}>Save</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
