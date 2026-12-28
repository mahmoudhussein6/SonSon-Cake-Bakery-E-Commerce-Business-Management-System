import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CakeSlice, Menu, MessageCircle, ShoppingBag, X } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import { useSettings } from '../../hooks/useSettings';
import { getLocalized, getWhatsAppUrl } from '../../utils/format';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { ScrollToTopButton } from '../common/ScrollToTopButton';

export function StorefrontLayout() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [mobileOpen, setMobileOpen] = useState(false);
  const itemCount = useCartStore((s) => s.getItemCount());
  const { data: settings } = useSettings();

  const whatsappNumber = settings?.whatsapp || '01159757136';
  const brandName = getLocalized(settings?.businessName, lang) || t('brand.name');

  const navItems = [
    { to: '/', label: t('nav.home'), end: true },
    { to: '/menu', label: t('nav.menu') },
    { to: '/offers', label: t('nav.offers') },
    { to: '/custom-cakes', label: t('nav.customCakes') },
    { to: '/track-order', label: t('nav.trackOrder') },
    { to: '/about', label: t('nav.about') },
    { to: '/contact', label: t('nav.contact') },
  ];

  const isPaused = settings && !settings.orderAcceptance?.acceptingOrders;

  return (
    <div className="min-h-screen flex flex-col bg-cream text-brown-900">
      {isPaused && (
        <div className="bg-amber-100 border-b border-amber-200 px-4 py-2 text-center text-xs sm:text-sm font-medium text-amber-900">
          {getLocalized(settings.orderAcceptance.pausedMessage, lang)}
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-beige-200/70 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5 group">
            <img
              src={settings?.logoUrl || '/images/brand-character.jpg'}
              alt={brandName}
              className="h-10 w-10 rounded-full object-cover border border-blush-200 shadow-xs group-hover:scale-105 transition"
            />
            <div className="leading-tight">
              <div className="font-display text-base sm:text-lg font-bold text-brown-900">
                {brandName}
              </div>
              <div className="text-[10px] sm:text-xs text-brown-500 font-medium">
                {t('brand.tagline')}
              </div>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-blush-100 text-brown-900 font-semibold'
                      : 'text-brown-600 hover:bg-beige-100 hover:text-brown-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Link
              to="/cart"
              className="relative inline-flex items-center gap-1.5 rounded-full bg-brown-700 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-brown-800 transition"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">{t('nav.cart')}</span>
              {itemCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blush-300 px-1.5 text-[11px] font-bold text-brown-900">
                  {itemCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden rounded-xl p-2 text-brown-700 hover:bg-beige-100 cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-beige-100 bg-white px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-blush-100 text-brown-900 font-semibold'
                      : 'text-brown-700 hover:bg-beige-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-16 border-t border-beige-200 bg-beige-50">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <img
                  src={settings?.logoUrl || '/images/brand-character.jpg'}
                  alt={brandName}
                  className="h-9 w-9 rounded-full object-cover border border-blush-200"
                />
                <span className="font-display text-lg font-bold text-brown-900">{brandName}</span>
              </div>
              <p className="text-sm text-brown-600 leading-relaxed max-w-xs">
                {getLocalized(settings?.description, lang) || t('brand.subtitle')}
              </p>
            </div>

            <div>
              <h4 className="text-sm font-bold text-brown-900 mb-3">{t('nav.menu')}</h4>
              <ul className="space-y-2 text-sm text-brown-600">
                <li><Link to="/menu" className="hover:text-blush-500 transition">{t('nav.menu')}</Link></li>
                <li><Link to="/offers" className="hover:text-blush-500 transition">{t('nav.offers')}</Link></li>
                <li><Link to="/custom-cakes" className="hover:text-blush-500 transition">{t('nav.customCakes')}</Link></li>
                <li><Link to="/track-order" className="hover:text-blush-500 transition">{t('nav.trackOrder')}</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold text-brown-900 mb-3">{t('nav.contact')}</h4>
              <ul className="space-y-2.5 text-sm text-brown-600">
                <li>
                  <a
                    href={getWhatsAppUrl(whatsappNumber)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 hover:text-emerald-700 transition font-medium"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-600" />
                    <span>{t('common.whatsapp')}: {whatsappNumber}</span>
                  </a>
                </li>
                <li>
                  <span>{t('common.facebook')}: {settings?.facebookName || 'Hasnaa badr'}</span>
                </li>
                <li>
                  <Link to="/admin" className="text-xs text-brown-500 underline hover:text-brown-800">
                    {t('nav.admin')}
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-beige-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-brown-500">
            <span>© {new Date().getFullYear()} {brandName}. All rights reserved.</span>
            <span>Currency: EGP (Egyptian Pound)</span>
          </div>
        </div>
      </footer>

      {/* Scroll to top button */}
      <ScrollToTopButton />

      {/* Floating WhatsApp button */}
      <a
        href={getWhatsAppUrl(whatsappNumber)}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp"
        className="fixed bottom-5 end-5 z-30 flex h-13 w-13 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg hover:bg-emerald-700 hover:scale-105 transition"
      >
        <MessageCircle className="h-6 w-6" />
      </a>
    </div>
  );
}
