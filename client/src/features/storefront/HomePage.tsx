import { lazy, Suspense, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import gsap from 'gsap';
import { ArrowRight, CakeSlice, Heart, MessageCircle, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SceneLoader } from '../../components/3d/SceneLoader';
import { Reveal, StaggerGroup, StaggerItem } from '../../components/common/MotionPrimitives';
import { ProductCard } from '../../components/common/ProductCard';
import { TiltCard } from '../../components/common/TiltCard';
import { Spinner } from '../../components/ui/Card';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { useSettings } from '../../hooks/useSettings';
import { api } from '../../lib/api';
import type { ApiResponse, Category, Offer, Product } from '../../types';
import { formatDate, getLocalized, getWhatsAppUrl } from '../../utils/format';
import { ReviewsSection } from './ReviewsSection';

const CakeScene = lazy(() => import('../../components/3d/CakeScene'));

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

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* Luxury 3D Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blush-100/90 via-cream to-beige-100">
        {/* Soft decorative ambient blobs */}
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

            {/* Lazy-loaded 3D Cake Centerpiece */}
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

      {/* Promotional / Seasonal Banner */}
      {offers.length > 0 && (
        <Reveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" y={28}>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brown-900 via-brown-800 to-brown-700 px-6 py-8 sm:px-10 sm:py-10 text-white shadow-[var(--shadow-soft)]">
            <div className="pointer-events-none absolute -top-12 end-12 h-40 w-40 rounded-full bg-blush-300/20 blur-2xl" />
            <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blush-300/20 px-3 py-1 text-xs font-bold text-blush-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  {t('common.seasonal')}
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold">
                  {getLocalized(offers[0].title, lang) || t('home.promoTitle')}
                </h2>
                <p className="text-sm text-beige-100/90">
                  {getLocalized(offers[0].description, lang) || t('home.promoDesc')}
                </p>
              </div>
              <Link
                to="/offers"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-blush-200 px-6 py-3 text-sm font-bold text-brown-900 hover:bg-blush-300 transition"
              >
                <span>{t('home.shopOffers')}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </Reveal>
      )}

      {/* Categories Grid with Subtle 3D Tilt & Stagger */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal y={20}>
          <SectionHeading
            eyebrow={t('nav.menu')}
            title={t('home.categoriesTitle')}
            description={t('home.categoriesSubtitle')}
            action={
              <Link to="/menu" className="text-sm font-semibold text-blush-500 hover:text-brown-800 transition">
                {t('common.viewAll')}
              </Link>
            }
          />
        </Reveal>

        {loadingCats ? (
          <Spinner />
        ) : (
          <StaggerGroup className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4" stagger={0.06}>
            {categories.map((cat) => (
              <StaggerItem key={cat._id} className="h-full">
                <TiltCard maxTilt={5} className="h-full">
                  <Link
                    to={cat.slug === 'custom-cakes' ? '/custom-cakes' : `/menu?category=${cat.slug}`}
                    className="group block h-full rounded-2xl border border-beige-200/80 bg-white p-4 text-center shadow-[var(--shadow-card)] transition hover:border-blush-300 hover:bg-blush-50/40"
                  >
                    <div className="mx-auto mb-2.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blush-50 text-blush-500 group-hover:bg-blush-100 transition overflow-hidden shadow-xs">
                      {cat.image?.url ? (
                        <img src={cat.image.url} alt={getLocalized(cat.name, lang)} className="h-full w-full object-cover" />
                      ) : (
                        <CakeSlice className="h-6 w-6" />
                      )}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-brown-900 line-clamp-2">
                      {getLocalized(cat.name, lang)}
                    </div>
                    {cat.productCount !== undefined && (
                      <div className="mt-1 text-[11px] text-brown-500">{cat.productCount} items</div>
                    )}
                  </Link>
                </TiltCard>
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </section>

      {/* Featured Products */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal y={20}>
            <SectionHeading
              eyebrow={t('common.featured')}
              title={t('home.featuredTitle')}
              action={
                <Link to="/menu" className="text-sm font-semibold text-blush-500 hover:text-brown-800 transition">
                  {t('common.viewAll')}
                </Link>
              }
            />
          </Reveal>
          <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" stagger={0.08}>
            {featured.map((p) => (
              <StaggerItem key={p._id} className="h-full">
                <ProductCard product={p} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        </section>
      )}

      {/* Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal y={20}>
            <SectionHeading
              eyebrow={t('common.bestSeller')}
              title={t('home.bestSellersTitle')}
              action={
                <Link to="/menu" className="text-sm font-semibold text-blush-500 hover:text-brown-800 transition">
                  {t('common.viewAll')}
                </Link>
              }
            />
          </Reveal>
          <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" stagger={0.08}>
            {bestSellers.map((p) => (
              <StaggerItem key={p._id} className="h-full">
                <ProductCard product={p} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        </section>
      )}

      {/* Data-Driven Special Offers Section */}
      {offers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal y={20}>
            <SectionHeading
              eyebrow={t('common.seasonal')}
              title={t('home.offersTitle')}
              description={t('home.offersSubtitle')}
              action={
                <Link to="/offers" className="text-sm font-semibold text-blush-500 hover:text-brown-800 transition">
                  {t('common.viewAll')}
                </Link>
              }
            />
          </Reveal>
          <StaggerGroup className="grid gap-4 md:grid-cols-2" stagger={0.1}>
            {offers.map((offer) => (
              <StaggerItem key={offer._id} className="h-full">
                <TiltCard maxTilt={4} className="h-full">
                  <Link
                    to="/offers"
                    className="block h-full rounded-3xl border border-blush-200 bg-gradient-to-br from-blush-50 via-white to-beige-50/70 p-6 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-soft)] transition"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-brown-900">
                          {getLocalized(offer.title, lang)}
                        </h3>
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
                    <div className="mt-4 text-xs text-brown-500">
                      {formatDate(offer.startDate)} — {formatDate(offer.endDate)}
                    </div>
                  </Link>
                </TiltCard>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </section>
      )}

      {/* Luxury Custom Cake Showcase (UI Architecture Ready for Future 3D Customizer) */}
      <Reveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" y={30}>
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl border border-blush-200 bg-gradient-to-br from-blush-50 via-white to-beige-100 p-6 sm:p-10 lg:grid-cols-2 shadow-[var(--shadow-card)]">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blush-100 px-3 py-1 text-xs font-bold text-blush-500">
              <Sparkles className="h-3.5 w-3.5" />
              {t('nav.customCakes')}
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-brown-900">
              {t('home.customCakeBannerTitle')}
            </h2>
            <p className="text-sm sm:text-base text-brown-600 leading-relaxed">
              {t('home.customCakeBannerDesc')}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {(['birthday', 'engagement', 'wedding', 'kids', 'custom'] as const).map((key) => (
                <span
                  key={key}
                  className="rounded-full border border-beige-200 bg-white px-3 py-1 text-xs font-semibold text-brown-700"
                >
                  {t(`home.occasions.${key}`)}
                </span>
              ))}
            </div>
            <div className="pt-2">
              <Link
                to="/custom-cakes"
                className="inline-flex items-center gap-2 rounded-2xl bg-brown-700 px-6 py-3 text-sm font-bold text-white hover:bg-brown-800 transition"
              >
                <CakeSlice className="h-4 w-4" />
                <span>{t('home.orderCustomCake')}</span>
              </Link>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="relative h-64 w-64 sm:h-72 sm:w-72 overflow-hidden rounded-[2rem] border-4 border-white shadow-[var(--shadow-soft)] bg-blush-50">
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
        <div className="rounded-3xl border border-beige-200 bg-white/90 p-8 sm:p-12 text-center shadow-[var(--shadow-card)]">
          <SectionHeading
            align="center"
            eyebrow={t('home.aboutEyebrow')}
            title={t('about.title')}
            description={t('about.story')}
          />
          <StaggerGroup className="grid gap-4 sm:grid-cols-2 max-w-3xl mx-auto text-start mt-6" stagger={0.12}>
            <StaggerItem>
              <div className="h-full rounded-2xl bg-blush-50/60 border border-blush-100 p-5">
                <h3 className="text-sm font-bold text-brown-900">{t('about.qualityTitle')}</h3>
                <p className="mt-1 text-xs sm:text-sm text-brown-600 leading-relaxed">{t('about.qualityDesc')}</p>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="h-full rounded-2xl bg-beige-50/80 border border-beige-200/70 p-5">
                <h3 className="text-sm font-bold text-brown-900">{t('about.contactTitle')}</h3>
                <p className="mt-1 text-xs sm:text-sm text-brown-600 leading-relaxed">{t('about.contactDesc')}</p>
              </div>
            </StaggerItem>
          </StaggerGroup>
          <Link
            to="/about"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-blush-500 hover:text-brown-800 transition"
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
        <div className="overflow-hidden rounded-3xl border-4 border-white shadow-[var(--shadow-soft)] bg-blush-50">
          <img
            src="/images/brand-thankyou.jpg"
            alt="Thank You from SonSon Cake & Bakery — Scan QR to follow on Facebook & Instagram or contact WhatsApp 01159757136"
            className="w-full h-auto object-cover"
          />
        </div>
      </Reveal>

      {/* WhatsApp CTA */}
      <Reveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" y={24}>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-3xl border border-emerald-200 bg-emerald-50/70 px-6 py-6 sm:px-10">
          <div>
            <h3 className="text-lg font-bold text-brown-900">{t('home.whatsappTitle')}</h3>
            <p className="text-sm text-brown-600">{t('home.whatsappDesc')}</p>
          </div>
          <a
            href={getWhatsAppUrl(whatsapp, 'Hello SonSon Cake & Bakery!')}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700 transition"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{t('home.chatWhatsApp')}</span>
          </a>
        </div>
      </Reveal>
    </div>
  );
}
