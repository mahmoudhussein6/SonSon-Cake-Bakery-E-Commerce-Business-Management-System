import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card, EmptyState } from '../../components/ui/Card';
import { useSettings } from '../../hooks/useSettings';
import { useCartStore } from '../../store/cartStore';
import { formatCurrency, getLocalized } from '../../utils/format';

export function CartPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { items, updateQuantity, removeItem, clearCart, getSubtotal } = useCartStore();
  const { data: settings } = useSettings();

  const subtotal = getSubtotal();
  const packagingFee = settings?.delivery?.defaultPackagingFee || 0;
  const estimatedTotal = subtotal + packagingFee;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState
          icon={<ShoppingBag className="h-12 w-12 text-blush-300" />}
          title={t('cart.empty')}
          action={
            <Link to="/menu">
              <Button>{t('cart.browseMenu')}</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl font-bold text-brown-900">{t('cart.title')}</h1>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
        >
          {t('cart.clearCart')}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-3">
          {items.map((item) => (
            <Card key={item.cartKey} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <Link
                  to={`/products/${item.slug}`}
                  className="text-base font-bold text-brown-900 hover:text-blush-500"
                >
                  {getLocalized(item.name, lang)}
                </Link>
                {item.selectedOptions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {item.selectedOptions.map((opt) => (
                      <span
                        key={`${opt.groupId}-${opt.choiceId}`}
                        className="rounded-full bg-blush-50 border border-blush-200 px-2 py-0.5 text-[11px] font-medium text-brown-700"
                      >
                        {getLocalized(opt.choiceName, lang)}
                        {opt.priceDelta > 0 ? ` (+${opt.priceDelta})` : ''}
                      </span>
                    ))}
                  </div>
                )}
                {item.specialInstructions && (
                  <p className="text-xs text-brown-500 italic">“{item.specialInstructions}”</p>
                )}
                <div className="text-xs text-brown-500">
                  {formatCurrency(item.unitPrice, lang)} × {item.quantity}
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="inline-flex items-center gap-2 rounded-xl border border-beige-200 px-2 py-1">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.cartKey, item.quantity - 1)}
                    className="p-1 hover:bg-beige-100 rounded-lg cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.cartKey, item.quantity + 1)}
                    className="p-1 hover:bg-beige-100 rounded-lg cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="text-sm font-extrabold text-brown-900 min-w-[72px] text-end">
                  {formatCurrency(item.unitPrice * item.quantity, lang)}
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.cartKey)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-xl cursor-pointer"
                  aria-label={t('cart.remove')}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>

        <Card className="h-fit space-y-4">
          <h2 className="text-lg font-bold text-brown-900">{t('checkout.orderSummary')}</h2>
          <div className="space-y-2 text-sm border-b border-beige-100 pb-3">
            <div className="flex justify-between text-brown-600">
              <span>{t('cart.subtotal')}</span>
              <span className="font-semibold text-brown-900">{formatCurrency(subtotal, lang)}</span>
            </div>
            {packagingFee > 0 && (
              <div className="flex justify-between text-brown-600">
                <span>{t('cart.packagingFee')}</span>
                <span className="font-semibold text-brown-900">{formatCurrency(packagingFee, lang)}</span>
              </div>
            )}
            <div className="flex justify-between text-brown-600">
              <span>{t('cart.deliveryFee')}</span>
              <span className="text-xs text-brown-500">{t('common.pendingConfirmation')}</span>
            </div>
          </div>
          <div className="flex justify-between text-base font-extrabold text-brown-900">
            <span>{t('cart.total')}</span>
            <span>{formatCurrency(estimatedTotal, lang)}</span>
          </div>
          <p className="text-[11px] text-brown-500">{t('cart.manualFeeNote')}</p>
          <Link to="/checkout" className="block">
            <Button size="lg" className="w-full">
              {t('cart.proceedToCheckout')}
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  );
}
