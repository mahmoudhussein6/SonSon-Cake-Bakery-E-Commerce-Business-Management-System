import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { SplashScreen } from './components/common/SplashScreen';
import { AdminLayout } from './components/layout/AdminLayout';
import { StorefrontLayout } from './components/layout/StorefrontLayout';
import { Spinner } from './components/ui/Card';
import { CategoriesAdminPage } from './features/categories/CategoriesAdminPage';
import { CustomersAdminPage } from './features/customers/CustomersAdminPage';
import { AdminLoginPage } from './features/dashboard/AdminLoginPage';
import { DashboardOverviewPage } from './features/dashboard/DashboardOverviewPage';
import { ExpensesAdminPage } from './features/expenses/ExpensesAdminPage';
import { OffersAdminPage } from './features/offers/OffersAdminPage';
import { OrdersAdminPage } from './features/orders/OrdersAdminPage';
import { PaymentsAdminPage } from './features/payments/PaymentsAdminPage';
import { ProductsAdminPage } from './features/products/ProductsAdminPage';
import { ReportsAdminPage } from './features/reports/ReportsAdminPage';
import { ReviewsAdminPage } from './features/reviews/ReviewsAdminPage';
import { SettingsAdminPage } from './features/settings/SettingsAdminPage';
import { AboutPage } from './features/storefront/AboutPage';
import { CartPage } from './features/storefront/CartPage';
import { CheckoutPage } from './features/storefront/CheckoutPage';
import { ContactPage } from './features/storefront/ContactPage';
import { CustomCakesPage } from './features/storefront/CustomCakesPage';
import { HomePage } from './features/storefront/HomePage';
import { MenuPage } from './features/storefront/MenuPage';
import { NotFoundPage } from './features/storefront/NotFoundPage';
import { OffersPage } from './features/storefront/OffersPage';
import { OrderConfirmationPage } from './features/storefront/OrderConfirmationPage';
import { ProductDetailsPage } from './features/storefront/ProductDetailsPage';
import { TrackOrderPage } from './features/storefront/TrackOrderPage';
import { useAuthStore } from './store/authStore';

function ProtectedAdminRoute() {
  const { admin, checked, checkAuth } = useAuthStore();

  useEffect(() => {
    if (!checked) {
      checkAuth();
    }
  }, [checked, checkAuth]);

  if (!checked) return <Spinner className="min-h-screen" />;
  if (!admin) return <Navigate to="/admin/login" replace />;
  return <AdminLayout />;
}

export default function App() {
  return (
    <>
      <SplashScreen />
      <Routes>
        {/* Customer Storefront */}
        <Route element={<StorefrontLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/products/:id" element={<ProductDetailsPage />} />
          <Route path="/custom-cakes" element={<CustomCakesPage />} />
          <Route path="/offers" element={<OffersPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-confirmation/:orderNumber" element={<OrderConfirmationPage />} />
          <Route path="/track-order" element={<TrackOrderPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Admin Auth */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Protected Admin Dashboard */}
        <Route path="/admin" element={<ProtectedAdminRoute />}>
          <Route index element={<DashboardOverviewPage />} />
          <Route path="orders" element={<OrdersAdminPage />} />
          <Route path="products" element={<ProductsAdminPage />} />
          <Route path="categories" element={<CategoriesAdminPage />} />
          <Route path="customers" element={<CustomersAdminPage />} />
          <Route path="offers" element={<OffersAdminPage />} />
          <Route path="reviews" element={<ReviewsAdminPage />} />
          <Route path="payments" element={<PaymentsAdminPage />} />
          <Route path="expenses" element={<ExpensesAdminPage />} />
          <Route path="reports" element={<ReportsAdminPage />} />
          <Route path="settings" element={<SettingsAdminPage />} />
        </Route>
      </Routes>
    </>
  );
}
