import { useQuery } from '@tanstack/react-query';
import { Calendar, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { StaggerGroup, StaggerItem } from '../../components/common/MotionPrimitives';
import { ProductCard } from '../../components/common/ProductCard';
import { TiltCard } from '../../components/common/TiltCard';
import { Card, EmptyState, Spinner } from '../../components/ui/Card';
import { api } from '../../lib/api';
import type { ApiResponse, Offer, Product } from '../../types';
import { formatDate, getLocalized } from '../../utils/format';

export function OffersPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;

  const { data: offers = [], isLoading: loadingOffers } = useQuery({
    queryKey: ['offers'],
    queryFn: async () => (await api.get<ApiResponse<Offer[]>>('/offers')).data.data,
  });

  const { data: seasonalProducts = [], isLoading: loadingProducts } = useQuery({
    queryKey: ['products', 'seasonal'],
    queryFn: async () =>
      (await api.get<ApiResponse<Product[]>>('/products?seasonal=true&limit=100')).data.data,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blush-100 px-3.5 py-1 text-xs font-bold text-blush-500 mb-3">
          <Sparkles className="h-3.5 w-3.5" />
          {t('common.seasonal')}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-brown-900">
          {t('nav.offers')}
        </h1>
        <p className="mt-2 text-sm text-brown-600">{t('home.promoDesc')}</p>
      </div>

      {loadingOffers ? (
        <Spinner />
      ) : (
        offers.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            {offers.map((offer) => (
              <TiltCard key={offer._id} maxTilt={4}>
                <Card className="h-full border-blush-200 bg-gradient-to-br from-blush-50 via-white to-beige-50/50 hover:shadow-[var(--shadow-soft)] transition-shadow">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold text-brown-900">
                        {getLocalized(offer.title, lang)}
                      </h2>
                      <p className="mt-1 text-sm text-brown-600">
                        {getLocalized(offer.description, lang)}
                      </p>
                    </div>
                    {offer.code && (
                      <span className="shrink-0 rounded-xl bg-brown-800 px-3 py-1 text-xs font-bold text-blush-200">
                        {offer.code}
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-xs text-brown-500">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      {formatDate(offer.startDate)} — {formatDate(offer.endDate)}
                    </span>
                  </div>
                </Card>
              </TiltCard>
            ))}
          </div>
        )
      )}

      <div>
        <h2 className="font-display text-2xl font-bold text-brown-900 mb-5">
          {t('home.promoTitle')}
        </h2>
        {loadingProducts ? (
          <Spinner />
        ) : seasonalProducts.length === 0 ? (
          <EmptyState title={t('common.noResults')} />
        ) : (
          <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" stagger={0.06}>
            {seasonalProducts.map((product) => (
              <StaggerItem key={product._id} className="h-full">
                <ProductCard product={product} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </div>
    </div>
  );
}
