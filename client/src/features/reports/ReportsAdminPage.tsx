import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, Spinner } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { api } from '../../lib/api';
import type { ApiResponse } from '../../types';
import { formatCurrency, getLocalized } from '../../utils/format';

interface FinancialReport {
  summary: {
    totalOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    uncompletedOrders: number;
    recognizedSales: number;
    productCosts: number;
    operatingExpenses: number;
    recognizedProfit: number;
    uncompletedOrderValue: number;
    uncompletedDeposits: number;
    verifiedPaymentsCollected: number;
    refundedTotal: number;
    netCollectedCash: number;
    pendingVerificationAmount: number;
  };
  accountingRules: { profitFormula: string; notes: string[] };
  salesByProduct: Array<{ name: { en: string; ar: string }; qty: number; revenue: number; cost: number }>;
  salesByCategory: Array<{ name: { en: string; ar: string }; qty: number; revenue: number }>;
  ordersBySource: { website: { count: number; total: number }; whatsapp: { count: number; total: number } };
  paymentMethodDistribution: Array<{ method: string; count: number; total: number }>;
}

export function ReportsAdminPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['financial-report', from, to],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      return (await api.get<ApiResponse<FinancialReport>>(`/reports/financial?${params.toString()}`)).data.data;
    },
  });

  if (isLoading || !data) return <Spinner />;
  const s = data.summary;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-brown-900">{t('admin.nav.reports')}</h1>
          <p className="text-xs text-brown-500 mt-1">{data.accountingRules.profitFormula}</p>
        </div>
        <div className="grid grid-cols-2 gap-2 w-full sm:w-auto">
          <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </div>

      {/* Main Profit Breakdown */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <div className="text-xs text-brown-500">Recognized Sales</div>
          <div className="text-xl font-extrabold text-brown-900 mt-1">{formatCurrency(s.recognizedSales, lang)}</div>
        </Card>
        <Card>
          <div className="text-xs text-brown-500">Product Cost Snapshots</div>
          <div className="text-xl font-extrabold text-amber-800 mt-1">{formatCurrency(s.productCosts, lang)}</div>
        </Card>
        <Card>
          <div className="text-xs text-brown-500">Operating Expenses</div>
          <div className="text-xl font-extrabold text-orange-700 mt-1">{formatCurrency(s.operatingExpenses, lang)}</div>
        </Card>
        <Card className="bg-emerald-50 border-emerald-200">
          <div className="text-xs font-semibold text-emerald-700">Recognized Profit</div>
          <div className="text-2xl font-extrabold text-emerald-900 mt-1">{formatCurrency(s.recognizedProfit, lang)}</div>
        </Card>
      </div>

      {/* Cash vs Uncompleted */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <div className="text-xs text-brown-500">Net Collected Cash (Verified)</div>
          <div className="text-lg font-bold text-emerald-700">{formatCurrency(s.netCollectedCash, lang)}</div>
          <div className="text-[11px] text-brown-500">Refunds: {formatCurrency(s.refundedTotal, lang)}</div>
        </Card>
        <Card>
          <div className="text-xs text-brown-500">Pending Verification (Not Cash)</div>
          <div className="text-lg font-bold text-amber-700">{formatCurrency(s.pendingVerificationAmount, lang)}</div>
        </Card>
        <Card>
          <div className="text-xs text-brown-500">Uncompleted Orders Value</div>
          <div className="text-lg font-bold text-brown-800">{formatCurrency(s.uncompletedOrderValue, lang)}</div>
          <div className="text-[11px] text-brown-500">Deposits: {formatCurrency(s.uncompletedDeposits, lang)}</div>
        </Card>
        <Card>
          <div className="text-xs text-brown-500">Orders Breakdown</div>
          <div className="text-sm font-semibold mt-1">
            Total: {s.totalOrders} • Done: {s.completedOrders} • Cancelled: {s.cancelledOrders}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-base font-bold mb-3">Website vs WhatsApp Orders</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl bg-beige-50 p-3">
              <div className="text-xs text-brown-500">Website</div>
              <div className="text-lg font-bold">{data.ordersBySource.website.count} orders</div>
              <div className="text-xs">{formatCurrency(data.ordersBySource.website.total, lang)}</div>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3">
              <div className="text-xs text-emerald-700">WhatsApp</div>
              <div className="text-lg font-bold">{data.ordersBySource.whatsapp.count} orders</div>
              <div className="text-xs">{formatCurrency(data.ordersBySource.whatsapp.total, lang)}</div>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-base font-bold mb-3">Payment Method Distribution</h2>
          <div className="space-y-2 text-sm">
            {data.paymentMethodDistribution.map((pm) => (
              <div key={pm.method} className="flex justify-between border-b border-beige-100 pb-1.5">
                <span className="capitalize">{pm.method.replace('_', ' ')} ({pm.count})</span>
                <span className="font-bold">{formatCurrency(pm.total, lang)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="text-base font-bold mb-3">Sales by Product (Recognized Orders)</h2>

        {/* Mobile: Stacked Product Sales List */}
        <div className="space-y-2.5 md:hidden">
          {data.salesByProduct.map((p, i) => (
            <div key={i} className="rounded-xl border border-beige-100 bg-beige-50/40 p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-brown-900 truncate">{getLocalized(p.name, lang)}</div>
                <div className="text-xs text-brown-500">{p.qty} sold • Cost: {formatCurrency(p.cost, lang)}</div>
              </div>
              <div className="text-sm font-bold text-brown-900 shrink-0">{formatCurrency(p.revenue, lang)}</div>
            </div>
          ))}
        </div>

        {/* Desktop: Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-beige-100 text-xs text-brown-500">
                <th className="py-2 text-start">Product</th>
                <th className="py-2 text-start">Qty Sold</th>
                <th className="py-2 text-start">Revenue</th>
                <th className="py-2 text-start">Cost Snapshot</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige-100">
              {data.salesByProduct.map((p, i) => (
                <tr key={i}>
                  <td className="py-2.5 font-semibold">{getLocalized(p.name, lang)}</td>
                  <td className="py-2.5">{p.qty}</td>
                  <td className="py-2.5">{formatCurrency(p.revenue, lang)}</td>
                  <td className="py-2.5 text-brown-500">{formatCurrency(p.cost, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
