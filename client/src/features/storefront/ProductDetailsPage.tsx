import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CakeSlice, Minus, Plus, ShoppingBag } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Card';
import { Textarea } from '../../components/ui/FormControls';
import { api } from '../../lib/api';
import { useCartStore } from '../../store/cartStore';
import type { ApiResponse, Product, SelectedOption } from '../../types';
import { formatCurrency, getLocalized } from '../../utils/format';
import { ReviewsSection } from './ReviewsSection';

export function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const addItem = useCartStore((s) => s.addItem);

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [instructions, setInstructions] = useState('');
  const [selectedByGroup, setSelectedByGroup] = useState<Record<string, string[]>>({});

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => (await api.get<ApiResponse<Product>>(`/products/${id}`)).data.data,
    enabled: Boolean(id),
  });

  const activeGroups = useMemo(
    () => (product?.optionGroups || []).filter((g) => g.isActive),
    [product]
  );

  const selectedOptions: SelectedOption[] = useMemo(() => {
    const result: SelectedOption[] = [];
    for (const group of activeGroups) {
      const picks = selectedByGroup[group.id] || [];
      for (const choiceId of picks) {
        const choice = group.choices.find((c) => c.id === choiceId && c.isActive);
        if (choice) {
          result.push({
            groupId: group.id,
            groupName: group.name,
            choiceId: choice.id,
            choiceName: choice.name,
            priceDelta: choice.priceDelta || 0,
          });
        }
      }
    }
    return result;
  }, [activeGroups, selectedByGroup]);

  const optionsTotal = selectedOptions.reduce((sum, o) => sum + o.priceDelta, 0);
  const unitPrice = (product?.price || 0) + optionsTotal;
  const lineTotal = unitPrice * quantity;

  const toggleChoice = (groupId: string, choiceId: string, type: 'single' | 'multiple') => {
    setSelectedByGroup((prev) => {
      const current = prev[groupId] || [];
      if (type === 'single') {
        return { ...prev, [groupId]: [choiceId] };
      }
      return {
        ...prev,
        [groupId]: current.includes(choiceId)
          ? current.filter((id) => id !== choiceId)
          : [...current, choiceId],
      };
    });
  };

  const handleAddToCart = () => {
    if (!product) return;
    if (product.pricingType === 'custom_quote') {
      navigate('/custom-cakes');
      return;
    }

    for (const group of activeGroups) {
      if (group.required && (!selectedByGroup[group.id] || selectedByGroup[group.id].length === 0)) {
        toast.error(t('product.selectRequired'), {
          description: getLocalized(group.name, lang),
        });
        return;
      }
    }

    addItem({
      productId: product._id,
      slug: product.slug,
      name: product.name,
      image: product.images?.[0]?.url,
      baseUnitPrice: product.price,
      selectedOptions,
      quantity,
      specialInstructions: instructions.trim() || undefined,
    });
    toast.success(t('common.addedToCart'), { description: getLocalized(product.name, lang) });
  };

  if (isLoading) return <Spinner />;
  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-brown-600">{t('common.noResults')}</p>
        <Link to="/menu" className="mt-4 inline-block text-sm font-bold text-blush-500 underline">
          {t('cart.browseMenu')}
        </Link>
      </div>
    );
  }

  const images = product.images || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/menu"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brown-600 hover:text-brown-900"
      >
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
        <span>{t('common.back')}</span>
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Images */}
        <div className="space-y-3">
          <div className="aspect-square overflow-hidden rounded-3xl border border-beige-200 bg-gradient-to-br from-blush-50 to-beige-100">
            {images[selectedImage]?.url ? (
              <img
                src={images[selectedImage].url}
                alt={getLocalized(product.name, lang)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center text-blush-300">
                <CakeSlice className="h-20 w-20" />
                <span className="mt-2 text-xs font-semibold text-brown-500/70">SonSon Cake &amp; Bakery</span>
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img, idx) => (
                <button
                  key={img.publicId}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 cursor-pointer ${
                    idx === selectedImage ? 'border-brown-700' : 'border-transparent'
                  }`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Customization */}
        <div className="space-y-6">
          <div>
            {product.needsConfirmation && (
              <span className="mb-2 inline-block rounded-full bg-amber-100 px-3 py-0.5 text-xs font-semibold text-amber-800">
                {t('common.pendingConfirmation')}
              </span>
            )}
            <h1 className="font-display text-3xl font-bold text-brown-900">
              {getLocalized(product.name, lang)}
            </h1>
            <div className="mt-2 text-2xl font-extrabold text-brown-800">
              {product.pricingType === 'custom_quote'
                ? t('product.customQuote')
                : formatCurrency(product.price, lang)}
            </div>
            {(product.description?.en || product.shortDescription?.en) && (
              <p className="mt-3 text-sm text-brown-600 leading-relaxed">
                {getLocalized(product.description, lang) || getLocalized(product.shortDescription, lang)}
              </p>
            )}
          </div>

          {/* Option Groups */}
          {activeGroups.map((group) => (
            <div key={group.id} className="rounded-2xl border border-beige-200 bg-white p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-brown-900">{getLocalized(group.name, lang)}</h3>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    group.required ? 'bg-blush-100 text-blush-500' : 'bg-beige-100 text-brown-600'
                  }`}
                >
                  {group.required ? t('common.required') : t('common.optional')}
                </span>
              </div>
              <div className="grid gap-2">
                {group.choices
                  .filter((c) => c.isActive)
                  .map((choice) => {
                    const checked = (selectedByGroup[group.id] || []).includes(choice.id);
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => toggleChoice(group.id, choice.id, group.type)}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition cursor-pointer ${
                          checked
                            ? 'border-brown-700 bg-blush-50 font-semibold text-brown-900'
                            : 'border-beige-200 bg-white text-brown-700 hover:bg-beige-50'
                        }`}
                      >
                        <span>{getLocalized(choice.name, lang)}</span>
                        {choice.priceDelta > 0 && (
                          <span className="text-xs font-bold text-brown-600">
                            +{formatCurrency(choice.priceDelta, lang)}
                          </span>
                        )}
                      </button>
                    );
                  })}
              </div>
            </div>
          ))}

          {product.pricingType !== 'custom_quote' && (
            <>
              <Textarea
                label={t('product.specialInstructions')}
                placeholder={t('product.specialInstructionsPlaceholder')}
                rows={2}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
              />

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <div className="inline-flex items-center gap-3 rounded-2xl border border-beige-200 bg-white px-3 py-2">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="rounded-lg p-1 hover:bg-beige-100 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-6 text-center text-sm font-bold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="rounded-lg p-1 hover:bg-beige-100 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <Button
                  size="lg"
                  className="flex-1"
                  disabled={!product.isAvailable}
                  onClick={handleAddToCart}
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>
                    {product.isAvailable
                      ? `${t('common.addToCart')} — ${formatCurrency(lineTotal, lang)}`
                      : t('common.unavailable')}
                  </span>
                </Button>
              </div>
            </>
          )}

          {product.pricingType === 'custom_quote' && (
            <Button size="lg" className="w-full" onClick={() => navigate('/custom-cakes')}>
              <CakeSlice className="h-4 w-4" />
              <span>{t('product.requestQuote')}</span>
            </Button>
          )}
        </div>
      </div>

      <ReviewsSection productId={product._id} />
    </div>
  );
}
