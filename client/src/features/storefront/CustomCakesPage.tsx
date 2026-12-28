import { useState, lazy, Suspense } from 'react';
import { CakeSlice, Sparkles, Upload } from 'lucide-react';
import { SceneLoader } from '../../components/3d/SceneLoader';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Select, Textarea } from '../../components/ui/FormControls';
import { Input } from '../../components/ui/Input';
import { useSettings } from '../../hooks/useSettings';
import { api, getErrorMessage } from '../../lib/api';
import type { ApiResponse, Order } from '../../types';
import { getLocalized } from '../../utils/format';

const CakeScene = lazy(() => import('../../components/3d/CakeScene'));

export function CustomCakesPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const navigate = useNavigate();
  const { data: settings } = useSettings();

  const sizes = settings?.customCake?.sizes?.filter((s) => s.isActive) || [];
  const fillings = settings?.customCake?.fillings?.filter((f) => f.isActive) || [];
  const occasions = settings?.customCake?.occasions?.filter((o) => o.isActive) || [];

  const [size, setSize] = useState('20');
  const [occasion, setOccasion] = useState('birthday');
  const [filling, setFilling] = useState('chocolate');
  const [designDescription, setDesignDescription] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [altPhone, setAltPhone] = useState('');
  const [fulfillmentMethod, setFulfillmentMethod] = useState<'delivery' | 'pickup'>('pickup');
  const [street, setStreet] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');
  const [refImage, setRefImage] = useState<{ url: string; publicId: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const selectedSizeObj = sizes.find((s) => s.size === size) || sizes[0];
  const servings = selectedSizeObj?.servings || '—';

  const handleUpload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const { data } = await api.post<ApiResponse<{ url: string; publicId: string }>>(
        '/orders/custom-cake/upload',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      setRefImage(data.data);
      toast.success('Reference image uploaded');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post<ApiResponse<Order>>('/orders/custom-cake', {
        customer: { name, phone, altPhone: altPhone || undefined },
        fulfillmentMethod,
        deliveryAddress: fulfillmentMethod === 'delivery' ? { street } : undefined,
        paymentMethod: 'cash',
        preferredDate: preferredDate || undefined,
        customerNotes: customerNotes || undefined,
        customCake: {
          size,
          servings,
          occasion,
          filling,
          designDescription,
          referenceImageUrl: refImage?.url,
          referenceImagePublicId: refImage?.publicId,
        },
      });
      toast.success(t('confirmation.title'));
      navigate(`/order-confirmation/${data.data.orderNumber}`, { state: { order: data.data } });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="text-center space-y-2">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blush-100 text-blush-500">
          <CakeSlice className="h-7 w-7" />
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-brown-900">
          {t('customCake.title')}
        </h1>
        <p className="max-w-xl mx-auto text-sm text-brown-600">{t('customCake.subtitle')}</p>
        <p className="inline-block rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-medium text-amber-800">
          {t('customCake.sizeNote')}
        </p>
      </div>

      {/* Future Interactive 3D Customizer Architecture Slot */}
      <div className="overflow-hidden rounded-3xl border border-blush-200 bg-gradient-to-br from-blush-50 via-cream to-beige-100 p-4 sm:p-6 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-blush-200 px-3 py-1 text-xs font-bold text-brown-800">
            <Sparkles className="h-3.5 w-3.5 text-blush-500" />
            3D Inspiration Preview
          </span>
          <span className="text-[11px] font-medium text-brown-500">
            Final price is always quoted by the owner after review
          </span>
        </div>
        <div className="rounded-2xl bg-white/40 overflow-hidden">
          <Suspense fallback={<SceneLoader />}>
            <CakeScene />
          </Suspense>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label={t('customCake.size')}
              value={size}
              onChange={(e) => setSize(e.target.value)}
              required
            >
              {sizes.map((s) => (
                <option key={s.size} value={s.size}>
                  Size {s.size} — ~{s.servings} servings
                </option>
              ))}
            </Select>
            <Input
              label={t('customCake.servings')}
              value={servings}
              readOnly
              className="bg-beige-50"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label={t('customCake.occasion')}
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              required
            >
              {occasions.map((o) => (
                <option key={o.id} value={getLocalized(o.name, lang)}>
                  {getLocalized(o.name, lang)}
                </option>
              ))}
            </Select>
            <Select
              label={t('customCake.filling')}
              value={filling}
              onChange={(e) => setFilling(e.target.value)}
              required
            >
              {fillings.map((f) => (
                <option key={f.id} value={getLocalized(f.name, lang)}>
                  {getLocalized(f.name, lang)}
                </option>
              ))}
            </Select>
          </div>

          <Textarea
            label={t('customCake.designDesc')}
            placeholder={t('customCake.designPlaceholder')}
            rows={4}
            required
            value={designDescription}
            onChange={(e) => setDesignDescription(e.target.value)}
          />

          <div className="space-y-2">
            <label className="block text-sm font-medium text-brown-800">
              {t('customCake.refImage')}
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-beige-300 bg-beige-50/50 p-5 text-center hover:border-blush-400 transition">
              <Upload className="h-6 w-6 text-brown-500 mb-1" />
              <span className="text-xs font-semibold text-brown-700">
                {uploading ? t('common.loading') : refImage ? 'Image uploaded — click to change' : t('customCake.uploadImage')}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleUpload(e.target.files?.[0])}
              />
            </label>
            {refImage && (
              <img src={refImage.url} alt="Reference" className="h-28 w-28 rounded-2xl object-cover border border-beige-200" />
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 border-t border-beige-100 pt-5">
            <Input
              label={t('checkout.fullName')}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label={t('checkout.phone')}
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Input
              label={t('checkout.altPhone')}
              value={altPhone}
              onChange={(e) => setAltPhone(e.target.value)}
            />
            <Input
              type="date"
              label={t('customCake.preferredDate')}
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label={t('checkout.deliveryMethod')}
              value={fulfillmentMethod}
              onChange={(e) => setFulfillmentMethod(e.target.value as 'delivery' | 'pickup')}
            >
              <option value="pickup">{t('checkout.pickup')}</option>
              <option value="delivery">{t('checkout.delivery')}</option>
            </Select>
            {fulfillmentMethod === 'delivery' && (
              <Input
                label={t('checkout.street')}
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
              />
            )}
          </div>

          <Textarea
            label={t('checkout.customerNotes')}
            rows={2}
            value={customerNotes}
            onChange={(e) => setCustomerNotes(e.target.value)}
          />

          <Button type="submit" size="lg" className="w-full" loading={submitting}>
            {t('customCake.submit')}
          </Button>
        </form>
      </Card>
    </div>
  );
}
