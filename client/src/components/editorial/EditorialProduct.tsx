import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CakeSlice, ShoppingBag, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useCartStore } from '../../store/cartStore';
import type { Category, Product } from '../../types';
import { cn } from '../../utils/cn';
import { formatCurrency, getLocalized } from '../../utils/format';

function useEditorialProductAction(product: Product) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const addItem = useCartStore((s) => s.addItem);

  const name = getLocalized(product.name, lang);
  const shortDesc = getLocalized(product.shortDescription, lang) || getLocalized(product.description, lang);
  const hasRequiredOptions = product.optionGroups?.some((g) => g.isActive && g.required);
  const isCustomQuote = product.pricingType === 'custom_quote';
  const coverImage = product.images?.[0]?.url;
  const targetUrl = isCustomQuote ? '/custom-cakes' : `/products/${product.slug}`;
  const categoryName =
    typeof product.category === 'object' ? getLocalized(product.category.name, lang) : '';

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

  return {
    t,
    lang,
    name,
    shortDesc,
    hasRequiredOptions,
    isCustomQuote,
    coverImage,
    targetUrl,
    categoryName,
    handleQuickAdd,
  };
}

function EditorialBadges({ product }: { product: Product }) {
  const { t } = useTranslation();
  if (!product.isSeasonal && !product.isBestSeller && product.isAvailable) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {product.isSeasonal && (
        <span className="inline-flex items-center gap-1 rounded-full bg-brown-900/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-blush-100 backdrop-blur">
          <Sparkles className="h-3 w-3 text-blush-300" />
          {t('common.seasonal')}
        </span>
      )}
      {product.isBestSeller && !product.isSeasonal && (
        <span className="rounded-full bg-blush-100/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-brown-900 backdrop-blur">
          {t('common.bestSeller')}
        </span>
      )}
      {!product.isAvailable && (
        <span className="rounded-full bg-stone-900/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur">
          {t('common.unavailable')}
        </span>
      )}
    </div>
  );
}

/**
 * Full-width alternating editorial magazine spread for hero / signature products.
 */
export function EditorialSpread({
  product,
  index = 0,
  reversed = false,
  onQuickView,
}: {
  product: Product;
  index?: number;
  reversed?: boolean;
  onQuickView?: (product: Product) => void;
}) {
  const prefersReduced = useReducedMotion();
  const {
    t,
    lang,
    name,
    shortDesc,
    hasRequiredOptions,
    isCustomQuote,
    coverImage,
    targetUrl,
    categoryName,
    handleQuickAdd,
  } = useEditorialProductAction(product);

  const issueNumber = String(index + 1).padStart(2, '0');

  return (
    <motion.article
      initial={prefersReduced ? undefined : { opacity: 0, y: 32 }}
      whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14"
    >
      {/* Oversized Editorial Image */}
      <Link
        to={targetUrl}
        className={cn(
          'group relative block overflow-hidden rounded-[2rem] bg-gradient-to-br from-blush-50 via-cream to-beige-100 lg:col-span-7',
          reversed && 'lg:order-2'
        )}
      >
        <div className="aspect-[4/3] sm:aspect-[16/11] w-full overflow-hidden">
          {coverImage ? (
            <img
              src={coverImage}
              alt={name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center text-blush-300">
              <CakeSlice className="h-16 w-16" />
              <span className="mt-2 text-xs font-medium tracking-widest uppercase text-brown-500/70">
                SonSon Bakery
              </span>
            </div>
          )}
        </div>
        <div className="absolute top-5 start-5">
          <EditorialBadges product={product} />
        </div>
      </Link>

      {/* Editorial Copy */}
      <div
        className={cn(
          'flex flex-col justify-center space-y-5 lg:col-span-5',
          reversed && 'lg:order-1'
        )}
      >
        <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-brown-500">
          <span className="font-display text-sm tracking-normal text-blush-500">{issueNumber}</span>
          <span className="h-px w-8 bg-beige-300" />
          <span>{categoryName || t('editorial.featuredLabel')}</span>
        </div>

        <Link to={targetUrl} className="group block">
          <h3 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold leading-[1.12] text-brown-900 transition-colors group-hover:text-blush-500">
            {name}
          </h3>
        </Link>

        {shortDesc && (
          <p className="max-w-md text-sm sm:text-base leading-relaxed text-brown-600">
            {shortDesc}
          </p>
        )}

        <div className="flex items-center justify-between border-y border-beige-200/90 py-4">
          <span className="text-xs uppercase tracking-[0.16em] text-brown-500">
            {isCustomQuote ? t('product.customQuote') : t('editorial.priceLabel')}
          </span>
          <span className="font-display text-2xl font-bold text-brown-900">
            {isCustomQuote ? t('product.customQuote') : formatCurrency(product.price, lang)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          {isCustomQuote ? (
            <Link
              to="/custom-cakes"
              className="inline-flex items-center gap-2 rounded-full bg-brown-800 px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white hover:bg-brown-900 transition"
            >
              <span>{t('product.requestQuote')}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          ) : hasRequiredOptions ? (
            <Link
              to={targetUrl}
              className="inline-flex items-center gap-2 rounded-full bg-brown-800 px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white hover:bg-brown-900 transition"
            >
              <span>{t('product.customize')}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={!product.isAvailable}
              className="inline-flex items-center gap-2 rounded-full bg-brown-800 px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white hover:bg-brown-900 transition disabled:opacity-40 cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>{t('common.addToCart')}</span>
            </button>
          )}

          {onQuickView ? (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="inline-flex items-center gap-1.5 border-b border-brown-400 pb-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-brown-700 hover:border-blush-500 hover:text-blush-500 transition cursor-pointer"
            >
              <span>{t('editorial.quickView')}</span>
            </button>
          ) : (
            <Link
              to={targetUrl}
              className="inline-flex items-center gap-1.5 border-b border-brown-400 pb-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-brown-700 hover:border-blush-500 hover:text-blush-500 transition"
            >
              <span>{t('editorial.exploreStory')}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  );
}

/**
 * Frameless magazine plate for asymmetric multi-column spreads.
 */
export function EditorialPlate({
  product,
  index,
  aspect = 'portrait',
  className,
  onQuickView,
}: {
  product: Product;
  index?: number;
  aspect?: 'portrait' | 'landscape' | 'square' | 'wide';
  className?: string;
  onQuickView?: (product: Product) => void;
}) {
  const prefersReduced = useReducedMotion();
  const {
    t,
    lang,
    name,
    shortDesc,
    hasRequiredOptions,
    isCustomQuote,
    coverImage,
    targetUrl,
    categoryName,
    handleQuickAdd,
  } = useEditorialProductAction(product);

  const aspectClasses = {
    portrait: 'aspect-[4/5]',
    landscape: 'aspect-[5/4]',
    square: 'aspect-square',
    wide: 'aspect-[16/10]',
  };

  return (
    <motion.article
      initial={prefersReduced ? undefined : { opacity: 0, y: 26 }}
      whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={cn('group flex flex-col', className)}
    >
      <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-blush-50 via-cream to-beige-100">
        <Link to={targetUrl} className={cn('block w-full overflow-hidden', aspectClasses[aspect])}>
          {coverImage ? (
            <img
              src={coverImage}
              alt={name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center text-blush-300">
              <CakeSlice className="h-12 w-12" />
            </div>
          )}
        </Link>

        <div className="absolute top-4 start-4">
          <EditorialBadges product={product} />
        </div>

        {/* Floating subtle Add button on image corner */}
        {!isCustomQuote && !hasRequiredOptions && product.isAvailable && (
          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={t('common.addToCart')}
            className="absolute bottom-4 end-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-brown-900 shadow-md opacity-95 sm:opacity-0 sm:translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 hover:bg-brown-800 hover:text-white cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>{t('common.addToCart')}</span>
          </button>
        )}
      </div>

      {/* Minimal Frameless Editorial Caption */}
      <div className="pt-4 space-y-2">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-brown-500">
          <span className="truncate">
            {index !== undefined ? `${String(index + 1).padStart(2, '0')} — ` : ''}
            {categoryName}
          </span>
          <span className="shrink-0 font-display text-base font-bold normal-case tracking-normal text-brown-900">
            {isCustomQuote ? t('product.customQuote') : formatCurrency(product.price, lang)}
          </span>
        </div>

        <Link to={targetUrl} className="block">
          <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug text-brown-900 transition-colors group-hover:text-blush-500">
            {name}
          </h3>
        </Link>

        {shortDesc && (
          <p className="text-xs sm:text-sm text-brown-600 line-clamp-2 leading-relaxed">
            {shortDesc}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-4 pt-1 border-t border-beige-200/70">
          {isCustomQuote ? (
            <Link
              to="/custom-cakes"
              className="pt-2 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-blush-500 hover:text-brown-900 transition"
            >
              <span>{t('product.requestQuote')}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          ) : hasRequiredOptions ? (
            <Link
              to={targetUrl}
              className="pt-2 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-brown-800 hover:text-blush-500 transition"
            >
              <span>{t('product.customize')}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={!product.isAvailable}
              className="pt-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-brown-800 hover:text-blush-500 transition disabled:opacity-40 cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>{t('common.addToCart')}</span>
            </button>
          )}

          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="pt-2 text-xs font-medium text-brown-500 hover:text-brown-900 underline underline-offset-4 cursor-pointer"
            >
              {t('editorial.quickView')}
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}

/**
 * Magazine-style frameless category showcase tile.
 */
export function EditorialCategoryFeature({
  category,
  className,
  aspect = 'aspect-[16/10]',
}: {
  category: Category;
  className?: string;
  aspect?: string;
}) {
  const { i18n, t } = useTranslation();
  const lang = i18n.language;
  const target = category.slug === 'custom-cakes' ? '/custom-cakes' : `/menu?category=${category.slug}`;

  return (
    <Link
      to={target}
      className={cn(
        'group relative block overflow-hidden rounded-[2rem] bg-beige-100',
        className
      )}
    >
      <div className={cn('w-full overflow-hidden', aspect)}>
        {category.image?.url ? (
          <img
            src={category.image.url}
            alt={getLocalized(category.name, lang)}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blush-100 to-beige-100 text-blush-300">
            <CakeSlice className="h-14 w-14" />
          </div>
        )}
      </div>

      {/* Subtle Warm Editorial Scrim */}
      <div className="absolute inset-0 bg-gradient-to-t from-brown-900/75 via-brown-900/20 to-transparent transition-opacity duration-500 group-hover:from-brown-900/85" />

      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex items-end justify-between gap-4 text-white">
        <div className="space-y-1">
          {category.productCount !== undefined && (
            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-blush-200">
              {category.productCount} {t('editorial.creations')}
            </div>
          )}
          <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
            {getLocalized(category.name, lang)}
          </h3>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/15 backdrop-blur transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 group-hover:bg-blush-200 group-hover:text-brown-900 group-hover:border-blush-200">
          <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </span>
      </div>
    </Link>
  );
}
