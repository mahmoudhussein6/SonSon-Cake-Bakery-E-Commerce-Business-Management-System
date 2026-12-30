import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  DollarSign,
  Receipt,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Card, Spinner } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { api } from '../../lib/api';
import type { ApiResponse, Order } from '../../types';
import { formatCurrency, formatDate, getLocalized } from '../../utils/format';

interface DashboardData {
  today: {
    recognizedSales: number;
    operatingExpenses: number;
    recognizedProfit: number;
    totalOrders: number;
  };
  month: {
    recognizedSales: number;
    operatingExpenses: number;
    recognizedProfit: number;
    totalOrders: number;
    completedOrders: number;
    cancelledOrders: number;
  };
  statusCounts: Record<string, number>;
  outstandingBalances: number;
  pendingPaymentsCount: number;
  customQuoteRequests: number;
  recentOrders: Order[];
  salesChart: Array<{ date: string; sales: number; orders: number }>;
  paymentMethodDistribution: Array<{ method: string; count: number; total: number }>;
  bestSellers: Array<{ name: { en: string; ar: string }; qty: number; revenue: number }>;
}

const PIE_COLORS = ['#724C35', '#D66789', '#D5B99E'];

export function DashboardOverviewPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-overview', from, to],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      return (await api.get<ApiResponse<DashboardData>>(`/reports/dashboard?${params.toString()}`)).data.data;
    },
  });

  if (isLoading || !data) return <Spinner />;

  const kpis = [
    { label: t('admin.kpi.todaySales'), value: formatCurrency(data.today.recognizedSales, lang), icon: DollarSign, color: 'text-emerald-700 bg-emerald-50' },
    { label: t('admin.kpi.monthlySales'), value: formatCurrency(data.month.recognizedSales, lang), icon: TrendingUp, color: 'text-blue-700 bg-blue-50' },
    { label: t('admin.kpi.todayExpenses'), value: formatCurrency(data.today.operatingExpenses, lang), icon: Receipt, color: 'text-amber-700 bg-amber-50' },
    { label: t('admin.kpi.monthlyExpenses'), value: formatCurrency(data.month.operatingExpenses, lang), icon: Receipt, color: 'text-orange-700 bg-orange-50' },
    { label: t('admin.kpi.dailyProfit'), value: formatCurrency(data.today.recognizedProfit, lang), icon: TrendingUp, color: 'text-blush-500 bg-blush-50' },
    { label: t('admin.kpi.monthlyProfit'), value: formatCurrency(data.month.recognizedProfit, lang), icon: TrendingUp, color: 'text-emerald-800 bg-emerald-100' },
    { label: t('admin.kpi.outstanding'), value: formatCurrency(data.outstandingBalances, lang), icon: AlertTriangle, color: 'text-rose-700 bg-rose-50' },
    { label: t('admin.kpi.pendingPayments'), value: String(data.pendingPaymentsCount), icon: ShoppingCart, color: 'text-amber-800 bg-amber-100' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-brown-900">
            {t('admin.nav.overview')}
          </h1>
          <p className="text-xs text-brown-500 mt-1">
            Recognized Profit = Recognized Sales − Product Cost Snapshots − Operating Expenses
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 w-full sm:w-auto">
          <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-brown-500">{kpi.label}</div>
                <div className="mt-1 text-xl font-extrabold text-brown-900">{kpi.value}</div>
              </div>
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${kpi.color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </Card>
          );
        })}
      </div>

      {/* Status Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {['new', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'completed', 'cancelled'].map(
          (status) => (
            <Link
              key={status}
              to={`/admin/orders?status=${status}`}
              className="rounded-2xl border border-beige-200 bg-white p-3 text-center hover:border-blush-300 transition"
            >
              <div className="text-lg font-extrabold text-brown-900">{data.statusCounts[status] || 0}</div>
              <div className="mt-1">
                <StatusBadge status={status} />
              </div>
            </Link>
          )
        )}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="text-base font-bold text-brown-900 mb-4">Sales Trend (EGP)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.salesChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6D3C1" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="sales" fill="#D66789" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="text-base font-bold text-brown-900 mb-4">Payment Methods</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.paymentMethodDistribution}
                  dataKey="total"
                  nameKey="method"
                  cx="50%"
                  cy="50%"
                  outerRadius={75}
                  label
                >
                  {data.paymentMethodDistribution.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recent Orders & Best Sellers */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-brown-900">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-bold text-blush-500 hover:underline">
              {t('common.viewAll')}
            </Link>
          </div>

          {/* Mobile: Compact Recent Order Cards */}
          <div className="space-y-2.5 md:hidden">
            {data.recentOrders.map((o) => (
              <div key={o._id} className="rounded-xl border border-beige-100 bg-beige-50/40 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-brown-900">{o.orderNumber}</span>
                  <span className="text-sm font-semibold text-brown-900">{formatCurrency(o.total, lang)}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-brown-600">
                  <span>{o.customerSnapshot.name}</span>
                  <span>{formatDate(o.createdAt)}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <StatusBadge status={o.orderStatus} />
                  <StatusBadge status={o.paymentStatus} />
                </div>
              </div>
            ))}
          </div>

          {/* Desktop: Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-beige-100 text-start text-xs text-brown-500">
                  <th className="py-2 text-start">Order #</th>
                  <th className="py-2 text-start">Customer</th>
                  <th className="py-2 text-start">Total</th>
                  <th className="py-2 text-start">Status</th>
                  <th className="py-2 text-start">Payment</th>
                  <th className="py-2 text-start">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige-100">
                {data.recentOrders.map((o) => (
                  <tr key={o._id}>
                    <td className="py-2.5 font-bold text-brown-900 whitespace-nowrap">{o.orderNumber}</td>
                    <td className="py-2.5 text-brown-700">{o.customerSnapshot.name}</td>
                    <td className="py-2.5 font-semibold whitespace-nowrap">{formatCurrency(o.total, lang)}</td>
                    <td className="py-2.5"><StatusBadge status={o.orderStatus} /></td>
                    <td className="py-2.5"><StatusBadge status={o.paymentStatus} /></td>
                    <td className="py-2.5 text-xs text-brown-500 whitespace-nowrap">{formatDate(o.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <h2 className="text-base font-bold text-brown-900 mb-4">Best-Selling Products</h2>
          <div className="space-y-3">
            {data.bestSellers.length === 0 ? (
              <p className="text-xs text-brown-500">{t('common.noResults')}</p>
            ) : (
              data.bestSellers.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-sm border-b border-beige-100 pb-2">
                  <div>
                    <div className="font-semibold text-brown-900">{getLocalized(item.name, lang)}</div>
                    <div className="text-xs text-brown-500">{item.qty} sold</div>
                  </div>
                  <div className="font-bold text-brown-800">{formatCurrency(item.revenue, lang)}</div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
