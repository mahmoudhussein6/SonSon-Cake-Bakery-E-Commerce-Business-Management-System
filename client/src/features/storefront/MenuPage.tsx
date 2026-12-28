import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { StaggerGroup, StaggerItem } from '../../components/common/MotionPrimitives';
import { ProductCard } from '../../components/common/ProductCard';
import { EmptyState, Spinner } from '../../components/ui/Card';
import { api } from '../../lib/api';
import type { ApiResponse, Category, Product } from '../../types';
import { getLocalized } from '../../utils/format';

export function MenuPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get('category') || '';
  const [search, setSearch] = useState('');

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get<ApiResponse<Category[]>>('/categories')).data.data,
  });

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products', selectedCategory, search],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory) params.set('category', selectedCategory);
      if (search.trim()) params.set('search', search.trim());
      params.set('limit', '150');
      return (await api.get<ApiResponse<Product[]>>(`/products?${params.toString()}`)).data.data;
    },
  });

  const setCategory = (slug: string) => {
    const next = new URLSearchParams(searchParams);
    if (slug) next.set('category', slug);
    else next.delete('category');
    setSearchParams(next);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-brown-900">
            {t('nav.menu')}
          </h1>
          <p className="mt-1 text-sm text-brown-500">{t('brand.tagline')}</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brown-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('common.search')}
            className="w-full rounded-full border border-beige-200 bg-white ps-10 pe-4 py-2.5 text-sm text-brown-900 focus:border-blush-400 focus:outline-none focus:ring-2 focus:ring-blush-200"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setCategory('')}
          className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
            !selectedCategory
              ? 'bg-brown-700 text-white'
              : 'bg-white border border-beige-200 text-brown-700 hover:bg-blush-50'
          }`}
        >
          {t('common.all')}
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            type="button"
            onClick={() => setCategory(cat.slug)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
              selectedCategory === cat.slug
                ? 'bg-brown-700 text-white'
                : 'bg-white border border-beige-200 text-brown-700 hover:bg-blush-50'
            }`}
          >
            {getLocalized(cat.name, lang)}
          </button>
        ))}
      </div>

      {isLoading ? (
        <Spinner />
      ) : products.length === 0 ? (
        <EmptyState title={t('common.noResults')} />
      ) : (
        <StaggerGroup key={selectedCategory + search} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" stagger={0.05}>
          {products.map((product) => (
            <StaggerItem key={product._id} className="h-full">
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </StaggerGroup>
      )}
    </div>
  );
}
