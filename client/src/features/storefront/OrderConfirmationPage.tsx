import { CheckCircle2, MessageCircle, Search } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useSettings } from '../../hooks/useSettings';
import type { Order } from '../../types';
import { formatCurrency, getWhatsAppUrl } from '../../utils/format';
import { readLastConfirmedOrder, type ConfirmedOrderSummary } from '../../utils/idempotency';

export function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { data: settings } = useSettings();
  const stateOrder = (location.state as { order?: Order | ConfirmedOrderSummary } | null)?.order;
  const order = stateOrder || readLastConfirmedOrder(orderNumber);
  const whatsapp = settings?.whatsapp || '01159757136';

  const waMessage = `Hello SonSon Cake & Bakery! I just placed order ${orderNumber}.`;

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <Card className="text-center space-y-5 p-8 sm:p-10">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
        <h1 className="font-display text-3xl font-bold text-brown-900">{t('confirmation.title')}</h1>
        <p className="text-sm text-brown-600">{t('confirmation.subtitle')}</p>

        <div className="rounded-2xl bg-blush-50 border border-blush-200 px-6 py-4">
          <div className="text-xs font-semibold uppercase text-brown-500">
            {t('confirmation.orderNumber')}
          </div>
          <div className="mt-1 text-2xl font-extrabold tracking-wide text-brown-900">
            {orderNumber}
          </div>
          {order && !order.isCustomQuoteRequest && (
            <div className="mt-2 text-sm font-bold text-brown-700">
              {t('cart.total')}: {formatCurrency(order.total, lang)}
            </div>
          )}
        </div>

        {order?.isCustomQuoteRequest && (
          <p className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs font-medium text-amber-900">
            {t('confirmation.quoteNotice')}
          </p>
        )}

        <p className="text-xs text-brown-500">{t('confirmation.trackPrompt')}</p>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link to={`/track-order?orderNumber=${orderNumber || ''}`}>
            <Button>
              <Search className="h-4 w-4" />
              <span>{t('confirmation.trackNow')}</span>
            </Button>
          </Link>
          <a href={getWhatsAppUrl(whatsapp, waMessage)} target="_blank" rel="noreferrer">
            <Button variant="outline">
              <MessageCircle className="h-4 w-4 text-emerald-600" />
              <span>{t('confirmation.sendWhatsApp')}</span>
            </Button>
          </a>
        </div>

        <Link to="/" className="block pt-2 text-xs font-semibold text-brown-500 hover:underline">
          {t('confirmation.backHome')}
        </Link>

        <div className="pt-4">
          <div className="overflow-hidden rounded-2xl border border-blush-200 shadow-sm">
            <img
              src="/images/brand-thankyou.jpg"
              alt="Thank you for supporting SonSon Cake & Bakery"
              className="w-full h-auto object-cover"
            />
          </div>
        </div>
      </Card>
    </div>
  );
}
