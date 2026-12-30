import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Clock, Eye, Plus, Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { CollapsibleSection } from '../../components/admin/CollapsibleSection';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/ui/Button';
import { Card, EmptyState, Spinner } from '../../components/ui/Card';
import { Select, Textarea } from '../../components/ui/FormControls';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { api, getErrorMessage } from '../../lib/api';
import type { ApiResponse, Order, OrderStatus, Product } from '../../types';
import { formatCurrency, formatDate, getLocalized } from '../../utils/format';

export function OrdersAdminPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const qc = useQueryClient();
  const [searchParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [sourceFilter, setSourceFilter] = useState('');
  const [search, setSearch] = useState('');

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [manualModal, setManualModal] = useState(false);

  const [newStatus, setNewStatus] = useState<OrderStatus>('confirmed');
  const [quotedPrice, setQuotedPrice] = useState('');
  const [deliveryFee, setDeliveryFee] = useState('');
  const [expectedAt, setExpectedAt] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [delayReason, setDelayReason] = useState('');
  const [delayNewTime, setDelayNewTime] = useState('');
  const [delayMessage, setDelayMessage] = useState('');

  const [manualForm, setManualForm] = useState({
    name: '',
    phone: '',
    fulfillmentMethod: 'delivery' as 'delivery' | 'pickup',
    street: '',
    paymentMethod: 'cash' as 'cash' | 'vodafone_cash' | 'instapay',
    deliveryFee: 0,
    discount: 0,
    productId: '',
    quantity: 1,
    customerNotes: '',
  });

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['admin-orders', statusFilter, sourceFilter, search],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: '50' });
      if (statusFilter) params.set('status', statusFilter);
      if (sourceFilter) params.set('source', sourceFilter);
      if (search.trim()) params.set('search', search.trim());
      return (await api.get<ApiResponse<Order[]>>(`/orders/admin/all?${params.toString()}`)).data.data;
    },
  });

  const { data: products = [] } = useQuery({
    queryKey: ['products-for-manual'],
    queryFn: async () =>
      (await api.get<ApiResponse<Product[]>>('/products?pricingType=fixed&limit=150')).data.data,
    enabled: manualModal,
  });

  const openOrder = (order: Order) => {
    setSelectedOrder(order);
    setNewStatus(order.orderStatus);
    setQuotedPrice(order.isCustomQuoteRequest ? String(order.subtotal || '') : '');
    setDeliveryFee(String(order.deliveryFee || 0));
    setExpectedAt(order.confirmedExpectedAt ? order.confirmedExpectedAt.slice(0, 16) : '');
    setInternalNotes(order.internalNotes || '');
    setDelayReason('');
    setDelayNewTime('');
    setDelayMessage('');
  };

  const updateStatusMutation = useMutation({
    mutationFn: () =>
      api.patch(`/orders/admin/${selectedOrder!._id}/status`, { orderStatus: newStatus }),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      qc.invalidateQueries({ queryKey: ['dashboard-overview'] });
      setSelectedOrder(res.data.data);
      toast.success('Order status updated');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const updateDetailsMutation = useMutation({
    mutationFn: () =>
      api.patch(`/orders/admin/${selectedOrder!._id}`, {
        deliveryFee: Number(deliveryFee || 0),
        internalNotes,
        confirmedExpectedAt: expectedAt || null,
        ...(selectedOrder?.isCustomQuoteRequest && quotedPrice
          ? { quotedPrice: Number(quotedPrice), quoteApproved: true }
          : {}),
      }),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      setSelectedOrder(res.data.data);
      toast.success('Order details saved');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const delayMutation = useMutation({
    mutationFn: () =>
      api.post(`/orders/admin/${selectedOrder!._id}/delay`, {
        reason: delayReason,
        newExpectedAt: delayNewTime,
        customerMessage: delayMessage,
      }),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      setSelectedOrder(res.data.data);
      setDelayReason('');
      setDelayNewTime('');
      setDelayMessage('');
      toast.success('Delay recorded & schedule updated');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const manualMutation = useMutation({
    mutationFn: () =>
      api.post('/orders/admin/manual', {
        source: 'whatsapp',
        customer: { name: manualForm.name, phone: manualForm.phone },
        fulfillmentMethod: manualForm.fulfillmentMethod,
        deliveryAddress: manualForm.fulfillmentMethod === 'delivery' ? { street: manualForm.street } : undefined,
        paymentMethod: manualForm.paymentMethod,
        deliveryFee: Number(manualForm.deliveryFee || 0),
        discount: Number(manualForm.discount || 0),
        customerNotes: manualForm.customerNotes,
        items: [{ productId: manualForm.productId, quantity: Number(manualForm.quantity), selectedOptions: [] }],
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('WhatsApp order created');
      setManualModal(false);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-brown-900">{t('admin.nav.orders')}</h1>
        <Button onClick={() => setManualModal(true)} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          <span>New WhatsApp Order</span>
        </Button>
      </div>

      {/* Filters */}
      <Card className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 p-4">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brown-500" />
          <input
            className="w-full rounded-xl border border-beige-200 bg-white ps-9 pe-3 py-2 text-sm focus:border-blush-400 focus:outline-none"
            placeholder="Order #, name, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="rounded-xl border border-beige-200 bg-white px-3 py-2 text-sm"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          {['new', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'completed', 'cancelled'].map((s) => (
            <option key={s} value={s}>{t(`status.${s}`)}</option>
          ))}
        </select>
        <select
          className="rounded-xl border border-beige-200 bg-white px-3 py-2 text-sm"
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
        >
          <option value="">All Sources</option>
          <option value="website">Website</option>
          <option value="whatsapp">WhatsApp</option>
        </select>
      </Card>

      {isLoading ? (
        <Spinner />
      ) : orders.length === 0 ? (
        <EmptyState title={t('common.noResults')} />
      ) : (
        <>
          {/* Mobile: Compact Order Cards */}
          <div className="space-y-3 md:hidden">
            {orders.map((o) => (
              <Card key={o._id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-sm text-brown-900">{o.orderNumber}</span>
                      {o.isCustomQuoteRequest && (
                        <span className="rounded bg-blush-100 px-1.5 py-0.5 text-[10px] font-bold text-blush-500">
                          Quote
                        </span>
                      )}
                      <span className="rounded bg-beige-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-brown-600">
                        {o.source}
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-semibold text-brown-800 truncate">
                      {o.customerSnapshot.name}
                    </div>
                    <div className="text-xs text-brown-500">{o.customerSnapshot.phone}</div>
                  </div>
                  <div className="text-end shrink-0">
                    <div className="text-sm font-extrabold text-brown-900">
                      {formatCurrency(o.total, lang)}
                    </div>
                    {o.remainingBalance > 0 && (
                      <div className="text-[11px] font-semibold text-rose-700">
                        Due: {formatCurrency(o.remainingBalance, lang)}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-beige-100 pt-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    <StatusBadge status={o.orderStatus} />
                    <StatusBadge status={o.paymentStatus} />
                  </div>
                  <span className="text-[11px] text-brown-500">{formatDate(o.createdAt)}</span>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => openOrder(o)}
                >
                  <Eye className="h-4 w-4" />
                  <span>View &amp; Manage Order</span>
                </Button>
              </Card>
            ))}
          </div>

          {/* Desktop: Full Data Table */}
          <Card className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-beige-100 text-xs text-brown-500">
                  <th className="py-2.5 text-start">Order #</th>
                  <th className="py-2.5 text-start">Source</th>
                  <th className="py-2.5 text-start">Customer</th>
                  <th className="py-2.5 text-start">Total</th>
                  <th className="py-2.5 text-start">Balance</th>
                  <th className="py-2.5 text-start">Order Status</th>
                  <th className="py-2.5 text-start">Payment</th>
                  <th className="py-2.5 text-start">Date</th>
                  <th className="py-2.5 text-end">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige-100">
                {orders.map((o) => (
                  <tr key={o._id} className="hover:bg-beige-50/60">
                    <td className="py-3 font-bold text-brown-900 whitespace-nowrap">
                      {o.orderNumber}
                      {o.isCustomQuoteRequest && (
                        <span className="ms-1.5 rounded bg-blush-100 px-1.5 py-0.5 text-[10px] text-blush-500">
                          Quote
                        </span>
                      )}
                    </td>
                    <td className="py-3 uppercase text-[11px] font-semibold text-brown-500">{o.source}</td>
                    <td className="py-3">
                      <div className="font-medium text-brown-900">{o.customerSnapshot.name}</div>
                      <div className="text-xs text-brown-500">{o.customerSnapshot.phone}</div>
                    </td>
                    <td className="py-3 font-semibold whitespace-nowrap">{formatCurrency(o.total, lang)}</td>
                    <td className="py-3 text-rose-700 font-medium whitespace-nowrap">
                      {formatCurrency(o.remainingBalance, lang)}
                    </td>
                    <td className="py-3"><StatusBadge status={o.orderStatus} /></td>
                    <td className="py-3"><StatusBadge status={o.paymentStatus} /></td>
                    <td className="py-3 text-xs text-brown-500 whitespace-nowrap">{formatDate(o.createdAt)}</td>
                    <td className="py-3 text-end">
                      <button
                        type="button"
                        onClick={() => openOrder(o)}
                        className="rounded-lg p-1.5 text-brown-700 hover:bg-beige-100 cursor-pointer"
                        aria-label={`View order ${o.orderNumber}`}
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}

      {/* Order Detail Modal (Responsive Collapsible Sections + Vertical Timeline) */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Order ${selectedOrder?.orderNumber || ''}`}
        maxWidth="max-w-3xl"
      >
        {selectedOrder && (
          <div className="space-y-4">
            {/* Summary Grid */}
            <div className="grid gap-3 sm:grid-cols-3 text-xs bg-beige-50 rounded-2xl p-4">
              <div>
                <div className="text-brown-500">Customer</div>
                <div className="font-bold text-brown-900">{selectedOrder.customerSnapshot.name}</div>
                <div>{selectedOrder.customerSnapshot.phone}</div>
              </div>
              <div>
                <div className="text-brown-500">Fulfillment</div>
                <div className="font-bold capitalize">{selectedOrder.fulfillmentMethod}</div>
                {selectedOrder.deliveryAddress?.street && <div>{selectedOrder.deliveryAddress.street}</div>}
              </div>
              <div>
                <div className="text-brown-500">Financials</div>
                <div className="font-bold">Total: {formatCurrency(selectedOrder.total, lang)}</div>
                <div>
                  Paid: {formatCurrency(selectedOrder.amountPaid, lang)} • Due:{' '}
                  {formatCurrency(selectedOrder.remainingBalance, lang)}
                </div>
              </div>
            </div>

            <CollapsibleSection title={`Items (${selectedOrder.items.length})`} defaultOpen>
              <div className="space-y-2">
                {selectedOrder.items.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-start justify-between gap-3 text-sm bg-beige-50/40 border border-beige-100 rounded-xl p-2.5"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-brown-900">
                        {item.quantity}× {getLocalized(item.nameSnapshot, lang)}
                      </div>
                      {item.selectedOptions?.length > 0 && (
                        <div className="text-xs text-brown-500">
                          {item.selectedOptions.map((opt) => getLocalized(opt.choiceName, lang)).join(', ')}
                        </div>
                      )}
                      {item.customCakeDetails && (
                        <div className="text-xs text-blush-500 mt-1">
                          Size: {item.customCakeDetails.size} | Filling: {item.customCakeDetails.filling} |{' '}
                          {item.customCakeDetails.designDescription}
                        </div>
                      )}
                    </div>
                    <div className="font-bold shrink-0">{formatCurrency(item.itemTotal, lang)}</div>
                  </div>
                ))}
              </div>
            </CollapsibleSection>

            <CollapsibleSection title="Status & Order Details" defaultOpen>
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                  <div className="flex-1">
                    <Select
                      label="Update Order Status"
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                    >
                      {['new', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'completed', 'cancelled'].map((s) => (
                        <option key={s} value={s}>{t(`status.${s}`)}</option>
                      ))}
                    </Select>
                  </div>
                  <Button
                    onClick={() => updateStatusMutation.mutate()}
                    loading={updateStatusMutation.isPending}
                    className="w-full sm:w-auto"
                  >
                    Update Status
                  </Button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 border-t border-beige-100 pt-4">
                  {selectedOrder.isCustomQuoteRequest && (
                    <Input
                      label="Quoted Price (EGP) — Approves Quote"
                      type="number"
                      value={quotedPrice}
                      onChange={(e) => setQuotedPrice(e.target.value)}
                    />
                  )}
                  <Input
                    label="Delivery Fee (EGP)"
                    type="number"
                    value={deliveryFee}
                    onChange={(e) => setDeliveryFee(e.target.value)}
                  />
                  <Input
                    label="Confirmed Expected Date/Time"
                    type="datetime-local"
                    value={expectedAt}
                    onChange={(e) => setExpectedAt(e.target.value)}
                  />
                  <div className="sm:col-span-2">
                    <Textarea
                      label="Internal Admin Notes (Private)"
                      rows={2}
                      value={internalNotes}
                      onChange={(e) => setInternalNotes(e.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-2 flex justify-end">
                    <Button
                      variant="secondary"
                      onClick={() => updateDetailsMutation.mutate()}
                      loading={updateDetailsMutation.isPending}
                      className="w-full sm:w-auto"
                    >
                      Save Order Details
                    </Button>
                  </div>
                </div>
              </div>
            </CollapsibleSection>

            {/* Vertical Order Timeline */}
            {selectedOrder.statusHistory?.length > 0 && (
              <CollapsibleSection title="Order Timeline" defaultOpen={false}>
                <ol className="relative border-s-2 border-blush-200 ms-2 ps-5 space-y-4">
                  {selectedOrder.statusHistory.map((entry, idx) => (
                    <li key={idx} className="relative">
                      <span className="absolute -start-[27px] top-1 h-3 w-3 rounded-full bg-blush-400 border-2 border-white" />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <StatusBadge status={entry.status} />
                        <span className="text-[11px] text-brown-500">
                          {formatDate(entry.changedAt, true)}
                        </span>
                      </div>
                      {entry.note && <p className="mt-1 text-xs text-brown-600">{entry.note}</p>}
                    </li>
                  ))}
                </ol>
              </CollapsibleSection>
            )}

            <CollapsibleSection
              title={
                <span className="inline-flex items-center gap-1.5 text-amber-800">
                  <Clock className="h-4 w-4" /> Record Delay / Reschedule
                </span>
              }
              defaultOpen={false}
            >
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input label="Reason" value={delayReason} onChange={(e) => setDelayReason(e.target.value)} />
                  <Input
                    label="New Expected Date/Time"
                    type="datetime-local"
                    value={delayNewTime}
                    onChange={(e) => setDelayNewTime(e.target.value)}
                  />
                  <div className="sm:col-span-2">
                    <Input
                      label="Message for Customer"
                      value={delayMessage}
                      onChange={(e) => setDelayMessage(e.target.value)}
                    />
                  </div>
                </div>
                <Button
                  variant="outline"
                  disabled={!delayReason || !delayNewTime || !delayMessage}
                  loading={delayMutation.isPending}
                  onClick={() => delayMutation.mutate()}
                  className="w-full sm:w-auto"
                >
                  Save Schedule Update
                </Button>
                {selectedOrder.delayHistory?.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    {selectedOrder.delayHistory.map((d, idx) => (
                      <div key={idx} className="text-xs rounded-xl bg-amber-50 p-2.5 text-amber-900">
                        <b>{formatDate(d.newExpectedAt, true)}</b> — {d.reason} ({d.customerMessage})
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CollapsibleSection>
          </div>
        )}
      </Modal>

      {/* Manual WhatsApp Order Modal */}
      <Modal open={manualModal} onClose={() => setManualModal(false)} title="Create Manual WhatsApp Order">
        <form onSubmit={(e) => { e.preventDefault(); manualMutation.mutate(); }} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Customer Name" required value={manualForm.name} onChange={(e) => setManualForm({ ...manualForm, name: e.target.value })} />
            <Input label="Phone Number" required value={manualForm.phone} onChange={(e) => setManualForm({ ...manualForm, phone: e.target.value })} />
            <Select label="Product" required value={manualForm.productId} onChange={(e) => setManualForm({ ...manualForm, productId: e.target.value })}>
              <option value="">Select product...</option>
              {products.map((p) => (
                <option key={p._id} value={p._id}>{getLocalized(p.name, lang)} — {p.price} EGP</option>
              ))}
            </Select>
            <Input label="Quantity" type="number" min={1} required value={manualForm.quantity} onChange={(e) => setManualForm({ ...manualForm, quantity: Number(e.target.value) })} />
            <Select label="Fulfillment" value={manualForm.fulfillmentMethod} onChange={(e) => setManualForm({ ...manualForm, fulfillmentMethod: e.target.value as 'delivery' | 'pickup' })}>
              <option value="delivery">Delivery</option>
              <option value="pickup">Pickup</option>
            </Select>
            <Select label="Payment Method" value={manualForm.paymentMethod} onChange={(e) => setManualForm({ ...manualForm, paymentMethod: e.target.value as 'cash' | 'vodafone_cash' | 'instapay' })}>
              <option value="cash">Cash</option>
              <option value="vodafone_cash">Vodafone Cash</option>
              <option value="instapay">InstaPay</option>
            </Select>
            {manualForm.fulfillmentMethod === 'delivery' && (
              <div className="sm:col-span-2">
                <Input label="Delivery Address" required value={manualForm.street} onChange={(e) => setManualForm({ ...manualForm, street: e.target.value })} />
              </div>
            )}
            <Input label="Delivery Fee (EGP)" type="number" value={manualForm.deliveryFee} onChange={(e) => setManualForm({ ...manualForm, deliveryFee: Number(e.target.value) })} />
            <Input label="Discount (EGP)" type="number" value={manualForm.discount} onChange={(e) => setManualForm({ ...manualForm, discount: Number(e.target.value) })} />
          </div>
          <Textarea label="Notes" rows={2} value={manualForm.customerNotes} onChange={(e) => setManualForm({ ...manualForm, customerNotes: e.target.value })} />
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setManualModal(false)}>Cancel</Button>
            <Button type="submit" loading={manualMutation.isPending}>Create Order</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
