import { useQuery } from '@tanstack/react-query';
import { Calendar, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Reveal, StaggerGroup, StaggerItem } from '../../components/common/MotionPrimitives';
import { EditorialPlate, EditorialSpread } from '../../components/editorial/EditorialProduct';
import { EmptyState, Spinner } from '../../components/ui/Card';
import { SectionHeading } from '../../components/ui/SectionHeading';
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

  const leadProducts = seasonalProducts.slice(0, 2);
  const restProducts = seasonalProducts.slice(2);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-20">
      <Reveal className="text-center max-w-2xl mx-auto space-y-3" y={20}>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blush-100 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-blush-500">
          <Sparkles className="h-3.5 w-3.5" />
          {t('common.seasonal')}
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-brown-900">
          {t('nav.offers')}
        </h1>
        <p className="text-sm sm:text-base text-brown-600 leading-relaxed">{t('home.promoDesc')}</p>
      </Reveal>

      {loadingOffers ? (
        <Spinner />
      ) : (
        offers.length > 0 && (
          <StaggerGroup className="grid gap-6 md:grid-cols-2" stagger={0.1}>
            {offers.map((offer, idx) => (
              <StaggerItem key={offer._id}>
                <div
                  className={`flex h-full flex-col justify-between rounded-[2rem] p-8 sm:p-10 ${
                    idx % 2 === 0
                      ? 'bg-gradient-to-br from-brown-900 via-brown-800 to-brown-700 text-white'
                      : 'bg-gradient-to-br from-blush-100 via-blush-50 to-beige-100 text-brown-900 border border-blush-200'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-display text-2xl sm:text-3xl font-bold">
                        {getLocalized(offer.title, lang)}
                      </h2>
                      {offer.code && (
                        <span
                          className={`shrink-0 rounded-full px-3.5 py-1 font-mono text-xs font-bold ${
                            idx % 2 === 0 ? 'bg-white/15 text-blush-200' : 'bg-brown-800 text-blush-200'
                          }`}
                        >
                          {offer.code}
                        </span>
                      )}
                    </div>
                    <p className={`text-sm leading-relaxed ${idx % 2 === 0 ? 'text-beige-100/90' : 'text-brown-600'}`}>
                      {getLocalized(offer.description, lang)}
                    </p>
                  </div>
                  <div className={`mt-6 flex items-center gap-2 border-t pt-4 text-xs ${idx % 2 === 0 ? 'border-white/15 text-beige-200' : 'border-blush-200 text-brown-500'}`}>
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      {formatDate(offer.startDate)} — {formatDate(offer.endDate)}
                    </span>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        )
      )}

      <div className="space-y-16">
        <Reveal y={20}>
          <SectionHeading
            eyebrow={t('common.seasonal')}
            title={t('home.promoTitle')}
            description={t('home.promoDesc')}
          />
        </Reveal>

        {loadingProducts ? (
          <Spinner />
        ) : seasonalProducts.length === 0 ? (
          <EmptyState title={t('common.noResults')} />
        ) : (
          <div className="space-y-20">
            {leadProducts.map((product, idx) => (
              <EditorialSpread
                key={product._id}
                product={product}
                index={idx}
                reversed={idx % 2 === 1}
              />
            ))}

            {restProducts.length > 0 && (
              <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3 border-t border-beige-200/70 pt-14">
                {restProducts.map((product, idx) => (
                  <div key={product._id} className={idx % 3 === 1 ? 'lg:mt-10' : ''}>
                    <EditorialPlate
                      product={product}
                      index={idx + leadProducts.length}
                      aspect={idx % 2 === 0 ? 'square' : 'portrait'}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
