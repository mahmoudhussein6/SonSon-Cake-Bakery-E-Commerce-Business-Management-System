import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Plus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/ui/Button';
import { Card, EmptyState, Spinner } from '../../components/ui/Card';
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
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-brown-900">{t('admin.nav.payments')}</h1>
          <p className="text-xs text-brown-500">
            Verify electronic payments manually only after confirming actual receipt.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          <span>Record Payment / Refund</span>
        </Button>
      </div>

      <Card className="flex gap-2 overflow-x-auto p-3">
        {['', 'pending_verification', 'verified', 'rejected', 'refunded'].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${
              statusFilter === s ? 'bg-brown-700 text-white' : 'bg-beige-100 text-brown-700 hover:bg-beige-200'
            }`}
          >
            {s ? t(`status.${s}`) : 'All'}
          </button>
        ))}
      </Card>

      {isLoading ? (
        <Spinner />
      ) : payments.length === 0 ? (
        <EmptyState title={t('common.noResults')} />
      ) : (
        <>
          {/* Mobile: Transaction List */}
          <div className="space-y-3 md:hidden">
            {payments.map((p) => (
              <Card key={p._id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-brown-900">{p.orderNumber}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-brown-500 capitalize">
                      <span>{p.type}</span>
                      <span>•</span>
                      <span>{p.method.replace('_', ' ')}</span>
                    </div>
                  </div>
                  <div className="text-end shrink-0">
                    <div className={`text-sm font-extrabold ${p.type === 'refund' ? 'text-rose-700' : 'text-brown-900'}`}>
                      {p.type === 'refund' ? '-' : ''}{formatCurrency(p.amount, lang)}
                    </div>
                  </div>
                </div>

                {p.transactionReference && (
                  <div className="rounded-lg bg-beige-50 px-2.5 py-1.5 text-xs font-mono text-brown-700">
                    Ref: {p.transactionReference}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-beige-100 pt-2.5">
                  <StatusBadge status={p.verificationStatus} />
                  <span className="text-[11px] text-brown-500">{formatDate(p.paymentDate, true)}</span>
                </div>

                {p.verificationStatus === 'pending_verification' && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                      onClick={() => verifyMutation.mutate({ id: p._id, verificationStatus: 'verified' })}
                    >
                      <Check className="h-4 w-4" />
                      <span>Verify</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="border-red-200 text-red-600 hover:bg-red-50"
                      onClick={() => verifyMutation.mutate({ id: p._id, verificationStatus: 'rejected' })}
                    >
                      <X className="h-4 w-4" />
                      <span>Reject</span>
                    </Button>
                  </div>
                )}
              </Card>
            ))}
          </div>

          {/* Desktop: Data Table */}
          <Card className="hidden md:block overflow-x-auto">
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
                    <td className="py-3 font-bold whitespace-nowrap">{p.orderNumber}</td>
                    <td className="py-3 capitalize text-xs">{p.type}</td>
                    <td className="py-3 capitalize text-xs whitespace-nowrap">{p.method.replace('_', ' ')}</td>
                    <td className="py-3 font-semibold whitespace-nowrap">{formatCurrency(p.amount, lang)}</td>
                    <td className="py-3 text-xs font-mono">{p.transactionReference || '—'}</td>
                    <td className="py-3"><StatusBadge status={p.verificationStatus} /></td>
                    <td className="py-3 text-xs text-brown-500 whitespace-nowrap">{formatDate(p.paymentDate, true)}</td>
                    <td className="py-3 text-end space-x-1 whitespace-nowrap">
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
        </>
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
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={createMutation.isPending}>Save</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
