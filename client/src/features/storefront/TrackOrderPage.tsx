import { useState } from 'react';
import { Clock, Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { api, getErrorMessage } from '../../lib/api';
import type { ApiResponse, Order } from '../../types';
import { formatCurrency, formatDate, getLocalized } from '../../utils/format';

export function TrackOrderPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [searchParams] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('orderNumber') || '');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post<ApiResponse<Order>>('/orders/track', {
        orderNumber: orderNumber.trim(),
        phone: phone.trim(),
      });
      setOrder(data.data);
    } catch (err) {
      setOrder(null);
      toast.error(getErrorMessage(err, t('track.notFound')));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-6">
      <div className="text-center">
        <h1 className="font-display text-3xl font-bold text-brown-900">{t('track.title')}</h1>
        <p className="mt-1 text-sm text-brown-500">{t('track.subtitle')}</p>
      </div>

      <Card>
        <form onSubmit={handleTrack} className="grid gap-4 sm:grid-cols-3 items-end">
          <Input
            label={t('track.orderNumber')}
            placeholder="SON-20261227-001"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
          />
          <Input
            label={t('track.phone')}
            placeholder="01xxxxxxxxx"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Button type="submit" loading={loading}>
            <Search className="h-4 w-4" />
            <span>{t('track.search')}</span>
          </Button>
        </form>
      </Card>

      {order && (
        <Card className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-beige-100 pb-4">
            <div>
              <div className="text-xs text-brown-500">{t('confirmation.orderNumber')}</div>
              <div className="text-xl font-extrabold text-brown-900">{order.orderNumber}</div>
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={order.orderStatus} />
              <StatusBadge status={order.paymentStatus} />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 text-sm">
            <div className="rounded-xl bg-beige-50 p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-brown-500">
                <Clock className="h-3.5 w-3.5" />
                {t('track.expectedTime')}
              </div>
              <div className="mt-1 font-bold text-brown-900">
                {order.confirmedExpectedAt
                  ? formatDate(order.confirmedExpectedAt, true)
                  : t('track.notConfirmedYet')}
              </div>
            </div>
            <div className="rounded-xl bg-beige-50 p-3">
              <div className="text-xs font-semibold text-brown-500">{t('cart.total')}</div>
              <div className="mt-1 font-bold text-brown-900">
                {order.isCustomQuoteRequest && !order.quoteApproved
                  ? t('product.customQuote')
                  : formatCurrency(order.total, lang)}
              </div>
              {!order.isCustomQuoteRequest && (
                <div className="text-xs text-brown-500 mt-0.5">
                  {t('track.amountPaid')}: {formatCurrency(order.amountPaid, lang)} •{' '}
                  {t('track.remainingBalance')}: {formatCurrency(order.remainingBalance, lang)}
                </div>
              )}
            </div>
          </div>

          {order.customerUpdateMessage && (
            <div className="rounded-xl bg-blush-50 border border-blush-200 p-3 text-sm text-brown-800">
              <div className="text-xs font-bold text-blush-500 mb-1">{t('track.delayNotice')}</div>
              <p>{order.customerUpdateMessage}</p>
            </div>
          )}

          {order.delayHistory && order.delayHistory.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-brown-900">Schedule Updates</h3>
              {order.delayHistory.map((d, i) => (
                <div key={i} className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  <div className="font-bold">New Expected Time: {formatDate(d.newExpectedAt, true)}</div>
                  <p className="mt-0.5">{d.customerMessage}</p>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2 border-t border-beige-100 pt-4">
            <h3 className="text-sm font-bold text-brown-900">{t('checkout.orderSummary')}</h3>
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between text-sm">
                <span className="text-brown-700">
                  {item.quantity}× {getLocalized(item.nameSnapshot, lang)}
                </span>
                <span className="font-semibold text-brown-900">
                  {item.pricingType === 'custom_quote' && !order.quoteApproved
                    ? t('product.customQuote')
                    : formatCurrency(item.itemTotal, lang)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 border-t border-beige-100 pt-4">
            <h3 className="text-sm font-bold text-brown-900">{t('track.timeline')}</h3>
            <ol className="space-y-2">
              {order.statusHistory.map((entry, idx) => (
                <li key={idx} className="flex items-center justify-between text-xs">
                  <StatusBadge status={entry.status} />
                  <span className="text-brown-500">{formatDate(entry.changedAt, true)}</span>
                </li>
              ))}
            </ol>
          </div>
        </Card>
      )}
    </div>
  );
}
