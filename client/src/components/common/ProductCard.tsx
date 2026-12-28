import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CakeSlice, ShoppingBag, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useCartStore } from '../../store/cartStore';
import type { Product } from '../../types';
import { formatCurrency, getLocalized } from '../../utils/format';
import { TiltCard } from './TiltCard';

export function ProductCard({ product }: { product: Product }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const addItem = useCartStore((s) => s.addItem);

  const name = getLocalized(product.name, lang);
  const shortDesc = getLocalized(product.shortDescription, lang);
  const hasRequiredOptions = product.optionGroups?.some((g) => g.isActive && g.required);
  const isCustomQuote = product.pricingType === 'custom_quote';
  const coverImage = product.images?.[0]?.url;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isCustomQuote || hasRequiredOptions || !product.isAvailable) return;
    addItem({
      productId: product._id,
      slug: product.slug,
      name: product.name,
      image: coverImage,
      baseUnitPrice: product.price,
      selectedOptions: [],
      quantity: 1,
    });
    toast.success(t('common.addedToCart'), { description: name });
  };

  const targetUrl = isCustomQuote ? '/custom-cakes' : `/products/${product.slug}`;

  return (
    <TiltCard maxTilt={5} className="h-full">
      <div className="group flex h-full flex-col overflow-hidden rounded-3xl border border-beige-200/70 bg-white shadow-[var(--shadow-card)] transition-all duration-300 hover:border-blush-200 hover:shadow-[var(--shadow-soft)]">
      <Link to={targetUrl} className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-blush-50 via-beige-50 to-blush-100">
        {coverImage ? (
          <img
            src={coverImage}
            alt={name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center text-blush-300">
            <CakeSlice className="h-12 w-12 mb-1" />
            <span className="text-[11px] font-medium text-brown-500/60">SonSon Bakery</span>
          </div>
        )}

        <div className="absolute top-3 start-3 flex flex-wrap gap-1.5">
          {product.isSeasonal && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brown-800/90 px-2.5 py-0.5 text-[10px] font-bold text-white">
              <Sparkles className="h-3 w-3 text-blush-300" />
              {t('common.seasonal')}
            </span>
          )}
          {product.isBestSeller && !product.isSeasonal && (
            <span className="rounded-full bg-blush-500 px-2.5 py-0.5 text-[10px] font-bold text-white">
              {t('common.bestSeller')}
            </span>
          )}
          {!product.isAvailable && (
            <span className="rounded-full bg-stone-800/85 px-2.5 py-0.5 text-[10px] font-bold text-white">
              {t('common.unavailable')}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link to={targetUrl} className="hover:text-blush-500 transition">
          <h3 className="text-sm sm:text-base font-bold text-brown-900 line-clamp-2">{name}</h3>
        </Link>
        {shortDesc && (
          <p className="mt-1 text-xs text-brown-500 line-clamp-2 leading-relaxed">{shortDesc}</p>
        )}

        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <div>
            {isCustomQuote ? (
              <span className="text-sm font-bold text-blush-500">{t('product.customQuote')}</span>
            ) : (
              <span className="text-base font-extrabold text-brown-800">
                {formatCurrency(product.price, lang)}
              </span>
            )}
          </div>

          {isCustomQuote ? (
            <Link
              to="/custom-cakes"
              className="inline-flex items-center gap-1.5 rounded-full bg-blush-100 px-3.5 py-2 text-xs font-bold text-brown-900 hover:bg-blush-200 transition"
            >
              {t('product.requestQuote')}
            </Link>
          ) : hasRequiredOptions ? (
            <Link
              to={`/products/${product.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-beige-100 px-3.5 py-2 text-xs font-bold text-brown-800 hover:bg-blush-100 transition"
            >
              {t('product.customize')}
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={!product.isAvailable}
              className="inline-flex items-center gap-1.5 rounded-full bg-brown-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-brown-800 transition disabled:opacity-40 cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>{t('common.addToCart')}</span>
            </button>
          )}
        </div>
      </div>
      </div>
    </TiltCard>
  );
}
