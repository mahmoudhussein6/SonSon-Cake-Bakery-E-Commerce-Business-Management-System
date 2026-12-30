import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, MessageCircle, ShoppingBag, X } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import { useSettings } from '../../hooks/useSettings';
import { getLocalized, getWhatsAppUrl } from '../../utils/format';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { ScrollToTopButton } from '../common/ScrollToTopButton';

export function StorefrontLayout() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReduced = useReducedMotion();
  const isRtl = lang === 'ar';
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
            <motion.button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              whileTap={prefersReduced ? undefined : { scale: 0.9 }}
              className="lg:hidden relative flex h-9 w-9 items-center justify-center rounded-xl text-brown-700 hover:bg-blush-50 cursor-pointer transition-colors"
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
            >
              <AnimatePresence mode="wait" initial={false}>
                {mobileOpen ? (
                  <motion.span
                    key="close"
                    initial={prefersReduced ? undefined : { rotate: -90, opacity: 0, scale: 0.6 }}
                    animate={prefersReduced ? undefined : { rotate: 0, opacity: 1, scale: 1 }}
                    exit={prefersReduced ? undefined : { rotate: 90, opacity: 0, scale: 0.6 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                  >
                    <X className="h-5 w-5" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="menu"
                    initial={prefersReduced ? undefined : { rotate: 90, opacity: 0, scale: 0.6 }}
                    animate={prefersReduced ? undefined : { rotate: 0, opacity: 1, scale: 1 }}
                    exit={prefersReduced ? undefined : { rotate: -90, opacity: 0, scale: 0.6 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                  >
                    <Menu className="h-5 w-5" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <>
              {/* Soft backdrop to close menu on tap outside */}
              <motion.div
                key="mobile-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.22 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-x-0 top-full h-screen bg-brown-900/20 backdrop-blur-[2px] lg:hidden z-30"
              />

              {/* Animated Mobile Dropdown Panel */}
              <motion.nav
                key="mobile-drawer"
                initial={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, height: 0, y: -12 }
                }
                animate={
                  prefersReduced
                    ? { opacity: 1 }
                    : { opacity: 1, height: 'auto', y: 0 }
                }
                exit={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, height: 0, y: -10 }
                }
                transition={{
                  duration: prefersReduced ? 0.1 : 0.36,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative z-40 lg:hidden overflow-hidden border-t border-beige-200/80 bg-white/98 backdrop-blur-md shadow-[var(--shadow-soft)]"
              >
                <motion.div
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  variants={{
                    hidden: {},
                    visible: {
                      transition: {
                        staggerChildren: prefersReduced ? 0 : 0.045,
                        delayChildren: prefersReduced ? 0 : 0.06,
                      },
                    },
                    exit: {
                      transition: {
                        staggerChildren: prefersReduced ? 0 : 0.025,
                        staggerDirection: -1,
                      },
                    },
                  }}
                  className="px-4 py-4 space-y-1.5"
                >
                  {navItems.map((item) => (
                    <motion.div
                      key={item.to}
                      variants={{
                        hidden: prefersReduced
                          ? { opacity: 0 }
                          : { opacity: 0, x: isRtl ? 18 : -18, y: -4 },
                        visible: {
                          opacity: 1,
                          x: 0,
                          y: 0,
                          transition: {
                            type: 'spring',
                            stiffness: 380,
                            damping: 28,
                          },
                        },
                        exit: prefersReduced
                          ? { opacity: 0 }
                          : {
                              opacity: 0,
                              x: isRtl ? 12 : -12,
                              transition: { duration: 0.14 },
                            },
                      }}
                      whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                    >
                      <NavLink
                        to={item.to}
                        end={item.end}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                            isActive
                              ? 'bg-blush-100 text-brown-900 font-bold shadow-xs'
                              : 'text-brown-700 hover:bg-beige-50 active:bg-blush-50'
                          }`
                        }
                      >
                        <span>{item.label}</span>
                        <span className="h-1.5 w-1.5 rounded-full bg-blush-300/70" />
                      </NavLink>
                    </motion.div>
                  ))}

                  <motion.div
                    variants={{
                      hidden: prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.28, ease: 'easeOut' },
                      },
                      exit: { opacity: 0, transition: { duration: 0.1 } },
                    }}
                    className="pt-3 mt-2 border-t border-beige-100"
                  >
                    <a
                      href={getWhatsAppUrl(whatsappNumber)}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>{t('home.chatWhatsApp')}</span>
                    </a>
                  </motion.div>
                </motion.div>
              </motion.nav>
            </>
          )}
        </AnimatePresence>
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
