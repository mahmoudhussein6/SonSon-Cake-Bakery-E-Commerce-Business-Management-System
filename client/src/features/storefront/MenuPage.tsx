import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CakeSlice, Search, ShoppingBag } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  EditorialPlate,
  EditorialSpread,
} from '../../components/editorial/EditorialProduct';
import { Button } from '../../components/ui/Button';
import { EmptyState, Spinner } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { api } from '../../lib/api';
import { useCartStore } from '../../store/cartStore';
import type { ApiResponse, Category, Product } from '../../types';
import { formatCurrency, getLocalized } from '../../utils/format';

type SortOption = 'default' | 'price_asc' | 'price_desc' | 'name';

export function MenuPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const addItem = useCartStore((s) => s.addItem);
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get('category') || '';
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get<ApiResponse<Category[]>>('/categories')).data.data,
  });

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products', selectedCategory, search, availableOnly],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory) params.set('category', selectedCategory);
      if (search.trim()) params.set('search', search.trim());
      if (availableOnly) params.set('available', 'true');
      params.set('limit', '150');
      return (await api.get<ApiResponse<Product[]>>(`/products?${params.toString()}`)).data.data;
    },
  });

  const sortedProducts = useMemo(() => {
    const list = [...products];
    if (sortBy === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'name') {
      list.sort((a, b) => getLocalized(a.name, lang).localeCompare(getLocalized(b.name, lang)));
    }
    return list;
  }, [products, sortBy, lang]);

  // Split products into repeating editorial magazine chapters (6 items per cycle: 1 spread + 2 asymmetric + 3 strip)
  const chapters = useMemo(() => {
    const result: Array<{
      spread?: Product;
      spreadIndex: number;
      pair: Product[];
      strip: Product[];
      startIndex: number;
    }> = [];

    for (let i = 0; i < sortedProducts.length; i += 6) {
      result.push({
        spread: sortedProducts[i],
        spreadIndex: Math.floor(i / 6),
        pair: sortedProducts.slice(i + 1, i + 3),
        strip: sortedProducts.slice(i + 3, i + 6),
        startIndex: i,
      });
    }
    return result;
  }, [sortedProducts]);

  const setCategory = (slug: string) => {
    const next = new URLSearchParams(searchParams);
    if (slug) next.set('category', slug);
    else next.delete('category');
    setSearchParams(next);
  };

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);

  const handleQuickAdd = (product: Product) => {
    addItem({
      productId: product._id,
      slug: product.slug,
      name: product.name,
      image: product.images?.[0]?.url,
      baseUnitPrice: product.price,
      selectedOptions: [],
      quantity: 1,
    });
    toast.success(t('common.addedToCart'), { description: getLocalized(product.name, lang) });
    setQuickViewProduct(null);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-12">
      {/* Editorial Magazine Header */}
      <header className="border-b border-beige-200 pb-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.22em] text-blush-500">
              {t('editorial.categoriesEyebrow')}
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-brown-900 leading-tight">
              {activeCategoryObj ? getLocalized(activeCategoryObj.name, lang) : t('nav.menu')}
            </h1>
            <p className="text-sm sm:text-base text-brown-600 leading-relaxed">
              {activeCategoryObj
                ? getLocalized(activeCategoryObj.description, lang) || t('brand.tagline')
                : t('editorial.discoverSub')}
            </p>
          </div>

          {/* Minimal Editorial Search & Controls */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative w-full sm:w-60">
              <Search className="pointer-events-none absolute start-0 top-1/2 -translate-y-1/2 h-4 w-4 text-brown-500" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('common.search')}
                className="w-full border-b border-beige-300 bg-transparent ps-7 pe-2 py-2 text-sm text-brown-900 placeholder:text-brown-400 focus:border-brown-800 focus:outline-none transition"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label={t('editorial.sortLabel')}
              className="border-b border-beige-300 bg-transparent py-2 pe-2 text-xs font-semibold uppercase tracking-[0.08em] text-brown-800 focus:border-brown-800 focus:outline-none cursor-pointer"
            >
              <option value="default">{t('editorial.sortDefault')}</option>
              <option value="price_asc">{t('editorial.sortPriceLow')}</option>
              <option value="price_desc">{t('editorial.sortPriceHigh')}</option>
              <option value="name">{t('editorial.sortName')}</option>
            </select>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-brown-700 cursor-pointer whitespace-nowrap">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="h-3.5 w-3.5 accent-brown-800"
              />
              <span>{t('editorial.availableOnly')}</span>
            </label>
          </div>
        </div>

        {/* Category Underline Navigation */}
        <nav className="flex gap-6 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategory('')}
            className={`shrink-0 border-b-2 pb-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
              !selectedCategory
                ? 'border-brown-900 text-brown-900'
                : 'border-transparent text-brown-500 hover:text-brown-900'
            }`}
          >
            {t('common.all')}
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => setCategory(cat.slug)}
              className={`shrink-0 border-b-2 pb-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                selectedCategory === cat.slug
                  ? 'border-brown-900 text-brown-900'
                  : 'border-transparent text-brown-500 hover:text-brown-900'
              }`}
            >
              {getLocalized(cat.name, lang)}
            </button>
          ))}
        </nav>
      </header>

      {/* Mixed Editorial Chapters */}
      {isLoading ? (
        <Spinner />
      ) : sortedProducts.length === 0 ? (
        <EmptyState title={t('common.noResults')} />
      ) : (
        <div className="space-y-24 sm:space-y-32">
          {chapters.map((chapter) => (
            <div key={chapter.startIndex} className="space-y-20 sm:space-y-24">
              {chapter.spread && (
                <EditorialSpread
                  product={chapter.spread}
                  index={chapter.startIndex}
                  reversed={chapter.spreadIndex % 2 === 1}
                  onQuickView={setQuickViewProduct}
                />
              )}

              {chapter.pair.length > 0 && (
                <div className="grid gap-10 lg:grid-cols-12 lg:gap-14 items-start">
                  {chapter.pair[0] && (
                    <div className={chapter.spreadIndex % 2 === 0 ? 'lg:col-span-7' : 'lg:col-span-5'}>
                      <EditorialPlate
                        product={chapter.pair[0]}
                        index={chapter.startIndex + 1}
                        aspect={chapter.spreadIndex % 2 === 0 ? 'wide' : 'portrait'}
                        onQuickView={setQuickViewProduct}
                      />
                    </div>
                  )}
                  {chapter.pair[1] && (
                    <div
                      className={
                        chapter.spreadIndex % 2 === 0
                          ? 'lg:col-span-5 lg:mt-16'
                          : 'lg:col-span-7 lg:mt-10'
                      }
                    >
                      <EditorialPlate
                        product={chapter.pair[1]}
                        index={chapter.startIndex + 2}
                        aspect={chapter.spreadIndex % 2 === 0 ? 'portrait' : 'landscape'}
                        onQuickView={setQuickViewProduct}
                      />
                    </div>
                  )}
                </div>
              )}

              {chapter.strip.length > 0 && (
                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3 border-t border-beige-200/70 pt-14">
                  {chapter.strip.map((product, idx) => (
                    <div key={product._id} className={idx === 1 ? 'lg:mt-8' : ''}>
                      <EditorialPlate
                        product={product}
                        index={chapter.startIndex + 3 + idx}
                        aspect={idx === 1 ? 'portrait' : 'square'}
                        onQuickView={setQuickViewProduct}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Editorial Quick View Modal */}
      <Modal
        open={Boolean(quickViewProduct)}
        onClose={() => setQuickViewProduct(null)}
        title={quickViewProduct ? getLocalized(quickViewProduct.name, lang) : ''}
        maxWidth="max-w-3xl"
      >
        {quickViewProduct && (
          <div className="grid gap-6 sm:grid-cols-2 items-center">
            <div className="overflow-hidden rounded-2xl bg-beige-50 aspect-[4/3]">
              {quickViewProduct.images?.[0]?.url ? (
                <img
                  src={quickViewProduct.images[0].url}
                  alt={getLocalized(quickViewProduct.name, lang)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-blush-300">
                  <CakeSlice className="h-14 w-14" />
                </div>
              )}
            </div>
            <div className="space-y-4">
              <div className="font-display text-2xl font-bold text-brown-900">
                {quickViewProduct.pricingType === 'custom_quote'
                  ? t('product.customQuote')
                  : formatCurrency(quickViewProduct.price, lang)}
              </div>
              <p className="text-sm text-brown-600 leading-relaxed">
                {getLocalized(quickViewProduct.description, lang) ||
                  getLocalized(quickViewProduct.shortDescription, lang)}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                {quickViewProduct.pricingType === 'custom_quote' ? (
                  <Link to="/custom-cakes" onClick={() => setQuickViewProduct(null)}>
                    <Button>{t('product.requestQuote')}</Button>
                  </Link>
                ) : quickViewProduct.optionGroups?.some((g) => g.isActive && g.required) ? (
                  <Link to={`/products/${quickViewProduct.slug}`} onClick={() => setQuickViewProduct(null)}>
                    <Button>{t('product.customize')}</Button>
                  </Link>
                ) : (
                  <Button
                    disabled={!quickViewProduct.isAvailable}
                    onClick={() => handleQuickAdd(quickViewProduct)}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>{t('common.addToCart')}</span>
                  </Button>
                )}
                <Link
                  to={quickViewProduct.pricingType === 'custom_quote' ? '/custom-cakes' : `/products/${quickViewProduct.slug}`}
                  onClick={() => setQuickViewProduct(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] text-brown-700 hover:text-blush-500 px-2 py-2"
                >
                  <span>{t('common.viewDetails')}</span>
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
