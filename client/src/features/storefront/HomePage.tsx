import { lazy, Suspense, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import gsap from 'gsap';
import { ArrowRight, CakeSlice, Heart, MessageCircle, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SceneLoader } from '../../components/3d/SceneLoader';
import { Reveal, StaggerGroup, StaggerItem } from '../../components/common/MotionPrimitives';
import {
  EditorialCategoryFeature,
  EditorialPlate,
  EditorialSpread,
} from '../../components/editorial/EditorialProduct';
import { Spinner } from '../../components/ui/Card';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { useSettings } from '../../hooks/useSettings';
import { api } from '../../lib/api';
import type { ApiResponse, Category, Offer, Product } from '../../types';
import { formatDate, getLocalized, getWhatsAppUrl } from '../../utils/format';
import { ReviewsSection } from './ReviewsSection';

const CakeScene = lazy(() => import('../../components/3d/CakeScene'));

const CATEGORY_MOSAIC_SPANS = [
  { col: 'lg:col-span-7', aspect: 'aspect-[16/10]' },
  { col: 'lg:col-span-5', aspect: 'aspect-[4/3] lg:aspect-[5/4]' },
  { col: 'lg:col-span-4', aspect: 'aspect-[4/5]' },
  { col: 'lg:col-span-4', aspect: 'aspect-[4/5]' },
  { col: 'lg:col-span-4', aspect: 'aspect-[4/5]' },
  { col: 'lg:col-span-6', aspect: 'aspect-[16/10]' },
  { col: 'lg:col-span-6', aspect: 'aspect-[16/10]' },
  { col: 'lg:col-span-4', aspect: 'aspect-square' },
  { col: 'lg:col-span-4', aspect: 'aspect-square' },
  { col: 'lg:col-span-4', aspect: 'aspect-square' },
];

export function HomePage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { data: settings } = useSettings();
  const heroCopyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!heroCopyRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, heroCopyRef);

    return () => ctx.revert();
  }, []);

  const { data: categories = [], isLoading: loadingCats } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get<ApiResponse<Category[]>>('/categories')).data.data,
  });

  const { data: featured = [] } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: async () =>
      (await api.get<ApiResponse<Product[]>>('/products?featured=true&limit=8')).data.data,
  });

  const { data: bestSellers = [] } = useQuery({
    queryKey: ['products', 'bestSellers'],
    queryFn: async () =>
      (await api.get<ApiResponse<Product[]>>('/products?bestSeller=true&limit=8')).data.data,
  });

  const { data: offers = [] } = useQuery({
    queryKey: ['offers'],
    queryFn: async () => (await api.get<ApiResponse<Offer[]>>('/offers')).data.data,
  });

  const whatsapp = settings?.whatsapp || '01159757136';

  const featuredLead = featured.slice(0, 2);
  const featuredPair = featured.slice(2, 4);
  const discoverPrimary = bestSellers.slice(0, 2);
  const discoverStrip = bestSellers.slice(2, 5);

  return (
    <div className="space-y-20 sm:space-y-28">
      {/* Luxury 3D Hero Section (Preserved) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blush-100/90 via-cream to-beige-100">
        <div className="pointer-events-none absolute -top-24 -end-24 h-80 w-80 rounded-full bg-blush-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -start-24 h-80 w-80 rounded-full bg-beige-200/60 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
            <div ref={heroCopyRef} className="space-y-6 text-center lg:text-start">
              <span className="hero-reveal inline-flex items-center gap-1.5 rounded-full bg-white/85 backdrop-blur border border-blush-200 px-4 py-1.5 text-xs font-semibold text-brown-700 shadow-xs">
                <Heart className="h-3.5 w-3.5 text-blush-500 fill-blush-300" />
                {t('home.heroBadge')}
              </span>
              <h1 className="hero-reveal font-display text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.15] text-brown-900">
                {t('home.heroTitle')}
              </h1>
              <p className="hero-reveal mx-auto lg:mx-0 max-w-lg text-sm sm:text-base text-brown-600 leading-relaxed">
                {t('home.heroDesc')}
              </p>
              <div className="hero-reveal flex flex-wrap justify-center lg:justify-start gap-3">
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2 rounded-2xl bg-brown-700 px-7 py-3.5 text-sm font-bold text-white shadow-md hover:bg-brown-800 hover:-translate-y-0.5 transition"
                >
                  <span>{t('home.exploreMenu')}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
                <Link
                  to="/custom-cakes"
                  className="inline-flex items-center gap-2 rounded-2xl border border-beige-300 bg-white/90 px-7 py-3.5 text-sm font-bold text-brown-800 hover:bg-blush-50 hover:-translate-y-0.5 transition"
                >
                  <CakeSlice className="h-4 w-4 text-blush-500" />
                  <span>{t('home.orderCustomCake')}</span>
                </Link>
              </div>
            </div>

            <div className="relative flex items-center justify-center">
              <div className="relative w-full max-w-[520px] rounded-[2.5rem] bg-gradient-to-b from-white/50 via-blush-50/40 to-beige-100/50 border border-white/80 shadow-[var(--shadow-soft)] overflow-hidden">
                <Suspense fallback={<SceneLoader />}>
                  <CakeScene />
                </Suspense>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Section 1: Featured Collection */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-24">
          <Reveal y={20}>
            <SectionHeading
              eyebrow={t('editorial.featuredLabel')}
              title={t('editorial.featuredCollection')}
              description={t('editorial.featuredCollectionSub')}
              action={
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-1.5 border-b border-brown-400 pb-0.5 text-xs font-bold uppercase tracking-[0.14em] text-brown-800 hover:border-blush-500 hover:text-blush-500 transition"
                >
                  <span>{t('common.viewAll')}</span>
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </Link>
              }
            />
          </Reveal>

          <div className="space-y-20 sm:space-y-28">
            {featuredLead.map((product, idx) => (
              <EditorialSpread
                key={product._id}
                product={product}
                index={idx}
                reversed={idx % 2 === 1}
              />
            ))}
          </div>

          {featuredPair.length > 0 && (
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-12 items-start">
              {featuredPair[0] && (
                <div className="lg:col-span-7">
                  <EditorialPlate product={featuredPair[0]} index={2} aspect="wide" />
                </div>
              )}
              {featuredPair[1] && (
                <div className="lg:col-span-5 lg:mt-16">
                  <EditorialPlate product={featuredPair[1]} index={3} aspect="portrait" />
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Editorial Section 2: Magazine Categories Mosaic */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal y={20}>
          <SectionHeading
            eyebrow={t('editorial.categoriesEyebrow')}
            title={t('home.categoriesTitle')}
            description={t('home.categoriesSubtitle')}
            action={
              <Link
                to="/menu"
                className="inline-flex items-center gap-1.5 border-b border-brown-400 pb-0.5 text-xs font-bold uppercase tracking-[0.14em] text-brown-800 hover:border-blush-500 hover:text-blush-500 transition"
              >
                <span>{t('common.viewAll')}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </Link>
            }
          />
        </Reveal>

        {loadingCats ? (
          <Spinner />
        ) : (
          <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5 sm:gap-6" stagger={0.07}>
            {categories.map((cat, idx) => {
              const span = CATEGORY_MOSAIC_SPANS[idx % CATEGORY_MOSAIC_SPANS.length];
              return (
                <StaggerItem key={cat._id} className={span.col}>
                  <EditorialCategoryFeature category={cat} aspect={span.aspect} />
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        )}
      </section>

      {/* Editorial Section 3: Discover Our Desserts (Asymmetric Spread) */}
      {bestSellers.length > 0 && (
        <section className="bg-gradient-to-b from-beige-50/80 via-cream to-blush-50/40 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
            <Reveal y={20}>
              <SectionHeading
                eyebrow={t('common.bestSeller')}
                title={t('editorial.discoverTitle')}
                description={t('editorial.discoverSub')}
                action={
                  <Link
                    to="/menu"
                    className="inline-flex items-center gap-1.5 border-b border-brown-400 pb-0.5 text-xs font-bold uppercase tracking-[0.14em] text-brown-800 hover:border-blush-500 hover:text-blush-500 transition"
                  >
                    <span>{t('common.viewAll')}</span>
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </Link>
                }
              />
            </Reveal>

            {discoverPrimary.length > 0 && (
              <div className="grid gap-10 lg:grid-cols-12 lg:gap-14 items-start">
                {discoverPrimary[0] && (
                  <div className="lg:col-span-5">
                    <EditorialPlate product={discoverPrimary[0]} index={0} aspect="portrait" />
                  </div>
                )}
                {discoverPrimary[1] && (
                  <div className="lg:col-span-7 lg:mt-14">
                    <EditorialPlate product={discoverPrimary[1]} index={1} aspect="landscape" />
                  </div>
                )}
              </div>
            )}

            {discoverStrip.length > 0 && (
              <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3 pt-4">
                {discoverStrip.map((product, idx) => (
                  <div key={product._id} className={idx === 1 ? 'lg:mt-10' : ''}>
                    <EditorialPlate
                      product={product}
                      index={idx + 2}
                      aspect={idx === 1 ? 'portrait' : 'square'}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Editorial Section 4: Seasonal Offers Double-Spread */}
      {offers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <Reveal y={20}>
            <SectionHeading
              eyebrow={t('common.seasonal')}
              title={t('home.offersTitle')}
              description={t('home.offersSubtitle')}
              action={
                <Link
                  to="/offers"
                  className="inline-flex items-center gap-1.5 border-b border-brown-400 pb-0.5 text-xs font-bold uppercase tracking-[0.14em] text-brown-800 hover:border-blush-500 hover:text-blush-500 transition"
                >
                  <span>{t('home.shopOffers')}</span>
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </Link>
              }
            />
          </Reveal>

          <StaggerGroup className="grid gap-6 lg:grid-cols-12" stagger={0.1}>
            {offers.map((offer, idx) => {
              const isLead = idx === 0;
              return (
                <StaggerItem
                  key={offer._id}
                  className={isLead && offers.length > 1 ? 'lg:col-span-7' : isLead ? 'lg:col-span-12' : 'lg:col-span-5'}
                >
                  <Link
                    to="/offers"
                    className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-[2rem] p-8 sm:p-12 transition-shadow duration-500 hover:shadow-[var(--shadow-soft)] ${
                      isLead
                        ? 'bg-gradient-to-br from-brown-900 via-brown-800 to-brown-700 text-white'
                        : 'bg-gradient-to-br from-blush-100 via-blush-50 to-beige-100 text-brown-900 border border-blush-200'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] ${
                            isLead ? 'bg-blush-300/20 text-blush-200' : 'bg-white text-blush-500'
                          }`}
                        >
                          <Sparkles className="h-3 w-3" />
                          {t('common.seasonal')}
                        </span>
                        {offer.code && (
                          <span
                            className={`rounded-full px-3.5 py-1 font-mono text-xs font-bold ${
                              isLead ? 'bg-white/15 text-blush-100' : 'bg-brown-800 text-blush-200'
                            }`}
                          >
                            {offer.code}
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
                        {getLocalized(offer.title, lang)}
                      </h3>
                      <p className={`max-w-xl text-sm sm:text-base leading-relaxed ${isLead ? 'text-beige-100/90' : 'text-brown-600'}`}>
                        {getLocalized(offer.description, lang)}
                      </p>
                    </div>

                    <div className={`mt-8 flex flex-wrap items-center justify-between gap-4 border-t pt-5 ${isLead ? 'border-white/15' : 'border-blush-200'}`}>
                      <span className={`text-xs ${isLead ? 'text-beige-200' : 'text-brown-500'}`}>
                        {formatDate(offer.startDate)} — {formatDate(offer.endDate)}
                      </span>
                      <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform">
                        <span>{t('home.shopOffers')}</span>
                        <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                      </span>
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </section>
      )}

      {/* Luxury Custom Cake Showcase (UI Architecture Ready for Future 3D Customizer) */}
      <Reveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" y={30}>
        <div className="grid items-center gap-8 overflow-hidden rounded-[2rem] border border-blush-200 bg-gradient-to-br from-blush-50 via-white to-beige-100 p-8 sm:p-12 lg:grid-cols-2">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blush-100 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-blush-500">
              <Sparkles className="h-3.5 w-3.5" />
              {t('nav.customCakes')}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight text-brown-900">
              {t('home.customCakeBannerTitle')}
            </h2>
            <p className="text-sm sm:text-base text-brown-600 leading-relaxed max-w-lg">
              {t('home.customCakeBannerDesc')}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {(['birthday', 'engagement', 'wedding', 'kids', 'custom'] as const).map((key) => (
                <span
                  key={key}
                  className="rounded-full border border-beige-200 bg-white/90 px-3.5 py-1 text-xs font-semibold text-brown-700"
                >
                  {t(`home.occasions.${key}`)}
                </span>
              ))}
            </div>
            <div className="pt-2">
              <Link
                to="/custom-cakes"
                className="inline-flex items-center gap-2 rounded-full bg-brown-800 px-7 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-white hover:bg-brown-900 transition"
              >
                <CakeSlice className="h-4 w-4" />
                <span>{t('home.orderCustomCake')}</span>
              </Link>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="relative h-72 w-72 sm:h-80 sm:w-80 overflow-hidden rounded-[2rem] border-4 border-white shadow-[var(--shadow-soft)] bg-blush-50">
              <img
                src={settings?.characterUrl || '/images/brand-character.jpg'}
                alt="SonSon Custom Cakes"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </Reveal>

      {/* About the Bakery */}
      <Reveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" y={28}>
        <div className="border-y border-beige-200 py-14 sm:py-20 text-center">
          <SectionHeading
            align="center"
            eyebrow={t('home.aboutEyebrow')}
            title={t('about.title')}
            description={t('about.story')}
          />
          <StaggerGroup className="grid gap-8 sm:grid-cols-2 max-w-3xl mx-auto text-start mt-10" stagger={0.12}>
            <StaggerItem>
              <div className="border-t border-blush-200 pt-5">
                <h3 className="font-display text-lg font-bold text-brown-900">{t('about.qualityTitle')}</h3>
                <p className="mt-1.5 text-sm text-brown-600 leading-relaxed">{t('about.qualityDesc')}</p>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="border-t border-beige-300 pt-5">
                <h3 className="font-display text-lg font-bold text-brown-900">{t('about.contactTitle')}</h3>
                <p className="mt-1.5 text-sm text-brown-600 leading-relaxed">{t('about.contactDesc')}</p>
              </div>
            </StaggerItem>
          </StaggerGroup>
          <Link
            to="/about"
            className="mt-8 inline-flex items-center gap-1.5 border-b border-blush-400 pb-0.5 text-xs font-bold uppercase tracking-[0.14em] text-blush-500 hover:text-brown-900 hover:border-brown-900 transition"
          >
            <span>{t('home.aboutLearnMore')}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </Reveal>

      {/* Customer Ratings & Feedback */}
      <Reveal y={26}>
        <ReviewsSection />
      </Reveal>

      {/* Thank You Brand Card */}
      <Reveal className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8" y={28}>
        <div className="overflow-hidden rounded-[2rem] border-4 border-white shadow-[var(--shadow-soft)] bg-blush-50">
          <img
            src="/images/brand-thankyou.jpg"
            alt="Thank You from SonSon Cake & Bakery — Scan QR to follow on Facebook & Instagram or contact WhatsApp 01159757136"
            className="w-full h-auto object-cover"
          />
        </div>
      </Reveal>

      {/* WhatsApp CTA */}
      <Reveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" y={24}>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-[2rem] border border-emerald-200 bg-emerald-50/70 px-6 py-7 sm:px-10">
          <div>
            <h3 className="font-display text-xl font-bold text-brown-900">{t('home.whatsappTitle')}</h3>
            <p className="text-sm text-brown-600">{t('home.whatsappDesc')}</p>
          </div>
          <a
            href={getWhatsAppUrl(whatsapp, 'Hello SonSon Cake & Bakery!')}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-xs font-bold uppercase tracking-[0.1em] text-white hover:bg-emerald-700 transition"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{t('home.chatWhatsApp')}</span>
          </a>
        </div>
      </Reveal>
    </div>
  );
}
