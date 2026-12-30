import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Phone, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, EmptyState, Spinner } from '../../components/ui/Card';
import { api } from '../../lib/api';
import type { ApiResponse, Customer } from '../../types';
import { formatCurrency, formatDate } from '../../utils/format';

export function CustomersAdminPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [search, setSearch] = useState('');

  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['admin-customers', search],
    queryFn: async () => {
      const q = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
      return (await api.get<ApiResponse<Customer[]>>(`/customers${q}`)).data.data;
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-brown-900">{t('admin.nav.customers')}</h1>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brown-500" />
          <input
            className="w-full rounded-xl border border-beige-200 bg-white ps-9 pe-3 py-2 text-sm focus:border-blush-400 focus:outline-none"
            placeholder="Search by name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <Spinner />
      ) : customers.length === 0 ? (
        <EmptyState title={t('common.noResults')} />
      ) : (
        <>
          {/* Mobile: Customer Cards */}
          <div className="space-y-3 md:hidden">
            {customers.map((c) => (
              <Card key={c._id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-brown-900 truncate">{c.name}</div>
                    <a
                      href={`tel:${c.phone}`}
                      className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-brown-600 hover:text-blush-500"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      <span>{c.phone}{c.altPhone ? ` / ${c.altPhone}` : ''}</span>
                    </a>
                  </div>
                  <div className="text-end shrink-0">
                    <div className="rounded-full bg-blush-100 px-2.5 py-0.5 text-xs font-bold text-brown-900">
                      {c.totalOrders} orders
                    </div>
                    <div className="mt-1 text-xs font-semibold text-emerald-700">
                      {formatCurrency(c.totalSpent || 0, lang)}
                    </div>
                  </div>
                </div>

                {c.addresses?.[0]?.street && (
                  <div className="flex items-start gap-1.5 text-xs text-brown-500 border-t border-beige-100 pt-2">
                    <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{c.addresses[0].street}</span>
                  </div>
                )}

                <div className="text-[11px] text-brown-400">
                  Last order: {formatDate(c.lastOrderAt, true)}
                </div>
              </Card>
            ))}
          </div>

          {/* Desktop: Data Table */}
          <Card className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-beige-100 text-xs text-brown-500">
                  <th className="py-2.5 text-start">Name</th>
                  <th className="py-2.5 text-start">Phone</th>
                  <th className="py-2.5 text-start">Orders</th>
                  <th className="py-2.5 text-start">Total Spent</th>
                  <th className="py-2.5 text-start">Saved Addresses</th>
                  <th className="py-2.5 text-start">Last Order</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige-100">
                {customers.map((c) => (
                  <tr key={c._id}>
                    <td className="py-3 font-bold text-brown-900">{c.name}</td>
                    <td className="py-3 whitespace-nowrap">{c.phone}{c.altPhone ? ` / ${c.altPhone}` : ''}</td>
                    <td className="py-3 font-semibold">{c.totalOrders}</td>
                    <td className="py-3 font-semibold text-emerald-700 whitespace-nowrap">
                      {formatCurrency(c.totalSpent || 0, lang)}
                    </td>
                    <td className="py-3 text-xs text-brown-500">
                      {c.addresses?.[0]?.street || '—'}
                    </td>
                    <td className="py-3 text-xs text-brown-500 whitespace-nowrap">{formatDate(c.lastOrderAt, true)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </div>
  );
}
