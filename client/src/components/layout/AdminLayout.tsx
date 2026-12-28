import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  BarChart3,
  CakeSlice,
  CreditCard,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Receipt,
  Settings,
  ShoppingCart,
  Star,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { ScrollToTopButton } from '../common/ScrollToTopButton';

export function AdminLayout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { admin, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/admin', label: t('admin.nav.overview'), icon: LayoutDashboard, end: true },
    { to: '/admin/orders', label: t('admin.nav.orders'), icon: ShoppingCart },
    { to: '/admin/products', label: t('admin.nav.products'), icon: Package },
    { to: '/admin/categories', label: t('admin.nav.categories'), icon: FolderKanban },
    { to: '/admin/customers', label: t('admin.nav.customers'), icon: Users },
    { to: '/admin/offers', label: t('admin.nav.offers'), icon: Tag },
    { to: '/admin/reviews', label: t('admin.nav.reviews'), icon: Star },
    { to: '/admin/payments', label: t('admin.nav.payments'), icon: CreditCard },
    { to: '/admin/expenses', label: t('admin.nav.expenses'), icon: Receipt },
    { to: '/admin/reports', label: t('admin.nav.reports'), icon: BarChart3 },
    { to: '/admin/settings', label: t('admin.nav.settings'), icon: Settings },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen flex bg-beige-50/70 text-brown-900">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-brown-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 start-0 z-50 flex w-64 shrink-0 flex-col border-e border-beige-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 lg:rtl:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-beige-100 px-5 py-4">
          <Link to="/admin" className="flex items-center gap-2.5">
            <img
              src="/images/brand-character.jpg"
              alt="SonSon"
              className="h-9 w-9 rounded-full object-cover border border-blush-200"
            />
            <div>
              <div className="font-display text-sm font-bold text-brown-900">SonSon Admin</div>
              <div className="text-[10px] text-brown-500">Bakery Management</div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1 text-brown-500 hover:bg-beige-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-blush-100 text-brown-900 font-semibold'
                      : 'text-brown-600 hover:bg-beige-100 hover:text-brown-900'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-beige-100 p-4 space-y-2">
          <Link
            to="/"
            target="_blank"
            className="flex items-center justify-center gap-2 rounded-xl border border-beige-200 px-3 py-2 text-xs font-semibold text-brown-700 hover:bg-beige-50 transition"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>View Storefront</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{t('admin.logout')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-beige-200/70 bg-white/90 backdrop-blur px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-xl p-2 text-brown-700 hover:bg-beige-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="text-sm font-semibold text-brown-800">
              {admin?.name || 'Admin'}
              <span className="ms-2 rounded-full bg-blush-100 px-2 py-0.5 text-[10px] font-bold uppercase text-blush-500">
                {admin?.role || 'owner'}
              </span>
            </div>
          </div>
          <LanguageSwitcher />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <ScrollToTopButton className="bottom-5" />
    </div>
  );
}
