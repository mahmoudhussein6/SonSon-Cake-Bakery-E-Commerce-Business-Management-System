import { useRef, useState } from 'react';
import axios from 'axios';
import { AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Select, Textarea } from '../../components/ui/FormControls';
import { Input } from '../../components/ui/Input';
import { useSettings } from '../../hooks/useSettings';
import { api, getErrorMessage } from '../../lib/api';
import { useCartStore } from '../../store/cartStore';
import type { PaymentMethod } from '../../types';
import { formatCurrency, getLocalized } from '../../utils/format';
import {
  clearPendingCheckout,
  createCheckoutFingerprint,
  getOrCreateCheckoutIdempotency,
  markPendingCheckoutConfirmed,
  type ConfirmedOrderSummary,
} from '../../utils/idempotency';

interface CheckoutOrderResponse {
  success: boolean;
  message: string;
  data: ConfirmedOrderSummary;
  isDuplicate?: boolean;
}

export function CheckoutPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const navigate = useNavigate();
  const { data: settings } = useSettings();
  const { items, getSubtotal, clearCart } = useCartStore();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [altPhone, setAltPhone] = useState('');
  const [fulfillmentMethod, setFulfillmentMethod] = useState<'delivery' | 'pickup'>('delivery');
  const [governorate, setGovernorate] = useState('');
  const [area, setArea] = useState('');
  const [street, setStreet] = useState('');
  const [details, setDetails] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTimeSlot, setPreferredTimeSlot] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [paymentReference, setPaymentReference] = useState('');
  const [offerCode, setOfferCode] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [retryNotice, setRetryNotice] = useState<string | null>(null);
  const [recoveredOrder, setRecoveredOrder] = useState<ConfirmedOrderSummary | null>(null);

  // Synchronous ref guard prevents rapid double-clicks within the same React render cycle
  const submittingRef = useRef(false);

  const subtotal = getSubtotal();
  const packagingFee = settings?.delivery?.defaultPackagingFee || 0;
  let deliveryFee = 0;
  if (fulfillmentMethod === 'delivery') {
    if (settings?.delivery?.feePolicy === 'fixed') {
      deliveryFee = settings.delivery.fixedFee || 0;
    } else if (settings?.delivery?.feePolicy === 'area' && area) {
      const matched = settings.delivery.areas.find((a) => a.name.en === area && a.isActive);
      deliveryFee = matched?.fee || 0;
    }
  }
  const estimatedTotal = subtotal + deliveryFee + packagingFee;

  const isPaused = settings && !settings.orderAcceptance?.acceptingOrders;

  const completeOrderNavigation = (order: ConfirmedOrderSummary, isDuplicate?: boolean) => {
    clearCart();
    clearPendingCheckout();
    toast.success(
      isDuplicate
        ? 'Your existing order was retrieved safely — no duplicate was created.'
        : t('confirmation.title')
    );
    try {
      navigate(`/order-confirmation/${order.orderNumber}`, { state: { order } });
    } catch {
      // If programmatic navigation fails, keep recovered order visible so customer can open it
      setRecoveredOrder(order);
    }
  };

  if (recoveredOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-brown-900">
          {t('confirmation.title')}
        </h1>
        <p className="text-sm text-brown-600">
          {t('confirmation.orderNumber')}: <strong>{recoveredOrder.orderNumber}</strong>
        </p>
        <Link to={`/order-confirmation/${recoveredOrder.orderNumber}`} state={{ order: recoveredOrder }}>
          <Button>{t('confirmation.trackNow')}</Button>
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <p className="text-brown-600">{t('cart.empty')}</p>
        <Link to="/menu">
          <Button>{t('cart.browseMenu')}</Button>
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    submittingRef.current = true;
    setSubmitting(true);
    setRetryNotice(null);

    const payload = {
      customer: {
        name: name.trim(),
        phone: phone.trim(),
        altPhone: altPhone.trim() || undefined,
      },
      fulfillmentMethod,
      deliveryAddress:
        fulfillmentMethod === 'delivery'
          ? {
              governorate: governorate.trim() || undefined,
              area: area.trim() || undefined,
              street: street.trim(),
              details: details.trim() || undefined,
            }
          : undefined,
      items: items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        selectedOptions: i.selectedOptions.map((o) => ({
          groupId: o.groupId,
          choiceId: o.choiceId,
        })),
        specialInstructions: i.specialInstructions,
      })),
      paymentMethod,
      paymentReference:
        paymentMethod !== 'cash' && paymentReference.trim() ? paymentReference.trim() : undefined,
      offerCode: offerCode.trim() || undefined,
      preferredDate: preferredDate || undefined,
      preferredTimeSlot: preferredTimeSlot.trim() || undefined,
      customerNotes: customerNotes.trim() || undefined,
    };

    const fingerprint = createCheckoutFingerprint(payload);
    const { key: idempotencyKey, confirmedOrder } = getOrCreateCheckoutIdempotency(fingerprint);

    // Recovery: if this exact checkout already succeeded earlier, navigate straight to confirmation
    if (confirmedOrder) {
      submittingRef.current = false;
      setSubmitting(false);
      completeOrderNavigation(confirmedOrder, true);
      return;
    }

    try {
      const { data } = await api.post<CheckoutOrderResponse>('/orders', payload, {
        headers: { 'Idempotency-Key': idempotencyKey },
        timeout: 20000,
      });

      if (!data.success || !data.data?.orderNumber) {
        throw new Error(data.message || 'Unable to confirm order creation');
      }

      // Persist confirmed order before clearing cart or navigating (for crash/navigation recovery)
      markPendingCheckoutConfirmed(fingerprint, data.data);
      setRecoveredOrder(data.data);
      completeOrderNavigation(data.data, data.isDuplicate);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        if (!err.response || err.code === 'ECONNABORTED') {
          // Network interruption or timeout: KEEP the same Idempotency-Key so retrying is safe
          setRetryNotice(
            'Connection interrupted or timed out. Your request ID has been saved — press Place Order again to safely retry without creating a duplicate order.'
          );
          toast.error('Network interruption. Please retry — no duplicate order will be created.');
        } else if (status === 409) {
          // Same key reused with modified payload: clear stored key so next attempt starts fresh
          clearPendingCheckout();
          toast.error(getErrorMessage(err, 'Order conflict detected. Please try submitting again.'));
        } else {
          toast.error(getErrorMessage(err));
        }
      } else {
        toast.error(getErrorMessage(err));
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-brown-900">{t('checkout.title')}</h1>
        <p className="text-sm text-brown-500 mt-1">{t('checkout.subtitle')}</p>
      </div>

      {isPaused && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">{t('checkout.ordersPausedTitle')}</div>
            <p>{getLocalized(settings.orderAcceptance.pausedMessage, lang)}</p>
          </div>
        </div>
      )}

      {retryNotice && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <p>{retryNotice}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-5">
          <Card className="space-y-4">
            <h2 className="text-base font-bold text-brown-900">{t('checkout.customerInfo')}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t('checkout.fullName')}
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                label={t('checkout.phone')}
                required
                placeholder="01xxxxxxxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Input
                label={t('checkout.altPhone')}
                value={altPhone}
                onChange={(e) => setAltPhone(e.target.value)}
              />
            </div>
          </Card>

          <Card className="space-y-4">
            <h2 className="text-base font-bold text-brown-900">{t('checkout.deliveryMethod')}</h2>
            <div className="grid grid-cols-2 gap-3">
              {(['delivery', 'pickup'] as const).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setFulfillmentMethod(method)}
                  className={`rounded-2xl border p-3.5 text-sm font-bold transition cursor-pointer ${
                    fulfillmentMethod === method
                      ? 'border-brown-700 bg-blush-50 text-brown-900'
                      : 'border-beige-200 bg-white text-brown-600 hover:bg-beige-50'
                  }`}
                >
                  {t(`checkout.${method}`)}
                </button>
              ))}
            </div>

            {fulfillmentMethod === 'delivery' ? (
              <div className="grid gap-4 sm:grid-cols-2 pt-2">
                <Input
                  label={t('checkout.governorate')}
                  value={governorate}
                  onChange={(e) => setGovernorate(e.target.value)}
                />
                {settings?.delivery?.feePolicy === 'area' && settings.delivery.areas.length > 0 ? (
                  <Select
                    label={t('checkout.area')}
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                  >
                    <option value="">Select area...</option>
                    {settings.delivery.areas
                      .filter((a) => a.isActive)
                      .map((a) => (
                        <option key={a.name.en} value={a.name.en}>
                          {getLocalized(a.name, lang)} ({formatCurrency(a.fee, lang)})
                        </option>
                      ))}
                  </Select>
                ) : (
                  <Input
                    label={t('checkout.area')}
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                  />
                )}
                <div className="sm:col-span-2">
                  <Input
                    label={t('checkout.street')}
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    label={t('checkout.addressDetails')}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                  />
                </div>
              </div>
            ) : (
              <p className="rounded-xl bg-beige-50 p-3 text-xs text-brown-700">
                {getLocalized(settings?.pickupInstructions, lang) || t('checkout.pickupNote')}
              </p>
            )}
          </Card>

          <Card className="space-y-4">
            <h2 className="text-base font-bold text-brown-900">{t('checkout.scheduling')}</h2>
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
              {t('checkout.schedulingNotice')}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                type="date"
                label={t('common.date')}
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
              />
              <Input
                label="Preferred Time Slot"
                placeholder="e.g., 5:00 PM - 7:00 PM"
                value={preferredTimeSlot}
                onChange={(e) => setPreferredTimeSlot(e.target.value)}
              />
            </div>
          </Card>

          <Card className="space-y-4">
            <h2 className="text-base font-bold text-brown-900">{t('checkout.paymentMethod')}</h2>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {(['cash', 'vodafone_cash', 'instapay'] as PaymentMethod[]).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`rounded-2xl border p-3 text-xs sm:text-sm font-bold transition cursor-pointer ${
                    paymentMethod === method
                      ? 'border-brown-700 bg-blush-50 text-brown-900'
                      : 'border-beige-200 bg-white text-brown-600 hover:bg-beige-50'
                  }`}
                >
                  {t(`checkout.${method}`)}
                </button>
              ))}
            </div>

            {paymentMethod === 'vodafone_cash' && (
              <div className="rounded-xl bg-blush-50 border border-blush-200 p-3.5 text-xs text-brown-800 space-y-1.5">
                <p className="font-bold">
                  Vodafone Cash: {settings?.payments?.vodafoneCashNumber || '01159757136'}
                </p>
                <p>{getLocalized(settings?.payments?.vodafoneCashInstructions, lang)}</p>
                <p className="font-semibold text-amber-800">{t('checkout.electronicNote')}</p>
              </div>
            )}

            {paymentMethod === 'instapay' && (
              <div className="rounded-xl bg-blush-50 border border-blush-200 p-3.5 text-xs text-brown-800 space-y-1.5">
                {settings?.payments?.instapayHandle && (
                  <p className="font-bold">InstaPay: {settings.payments.instapayHandle}</p>
                )}
                <p>{getLocalized(settings?.payments?.instapayInstructions, lang)}</p>
                <p className="font-semibold text-amber-800">{t('checkout.electronicNote')}</p>
              </div>
            )}

            {paymentMethod !== 'cash' && (
              <Input
                label={t('checkout.paymentRef')}
                placeholder="Transaction ID or sender number"
                value={paymentReference}
                onChange={(e) => setPaymentReference(e.target.value)}
              />
            )}

            <Textarea
              label={t('checkout.customerNotes')}
              rows={2}
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
            />
          </Card>
        </div>

        <Card className="h-fit space-y-4 sticky top-24">
          <h2 className="text-base font-bold text-brown-900">{t('checkout.orderSummary')}</h2>
          <div className="space-y-2 max-h-60 overflow-y-auto border-b border-beige-100 pb-3">
            {items.map((item) => (
              <div key={item.cartKey} className="flex justify-between text-xs gap-2">
                <span className="text-brown-700">
                  {item.quantity}× {getLocalized(item.name, lang)}
                </span>
                <span className="font-semibold text-brown-900 shrink-0">
                  {formatCurrency(item.unitPrice * item.quantity, lang)}
                </span>
              </div>
            ))}
          </div>

          <Input
            label={t('checkout.offerCode')}
            placeholder="Optional code"
            value={offerCode}
            onChange={(e) => setOfferCode(e.target.value.toUpperCase())}
          />

          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-brown-600">
              <span>{t('cart.subtotal')}</span>
              <span>{formatCurrency(subtotal, lang)}</span>
            </div>
            {fulfillmentMethod === 'delivery' && (
              <div className="flex justify-between text-brown-600">
                <span>{t('cart.deliveryFee')}</span>
                <span>{deliveryFee > 0 ? formatCurrency(deliveryFee, lang) : t('common.pendingConfirmation')}</span>
              </div>
            )}
            {packagingFee > 0 && (
              <div className="flex justify-between text-brown-600">
                <span>{t('cart.packagingFee')}</span>
                <span>{formatCurrency(packagingFee, lang)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-beige-100 pt-2 text-base font-extrabold text-brown-900">
              <span>{t('cart.total')}</span>
              <span>{formatCurrency(estimatedTotal, lang)}</span>
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={submitting}
            disabled={submitting || Boolean(isPaused)}
          >
            {submitting ? 'Placing Order...' : t('checkout.placeOrder')}
          </Button>
        </Card>
      </form>
    </div>
  );
}
