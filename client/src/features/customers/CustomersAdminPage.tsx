import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, Spinner } from '../../components/ui/Card';
import { api } from '../../lib/api';
import type { ApiResponse, Customer } from '../../types';
import { formatDate } from '../../utils/format';

export function CustomersAdminPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');

  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['admin-customers', search],
    queryFn: async () => {
      const q = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
      return (await api.get<ApiResponse<Customer[]>>(`/customers${q}`)).data.data;
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-brown-900">{t('admin.nav.customers')}</h1>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brown-500" />
          <input
            className="w-full rounded-xl border border-beige-200 bg-white ps-9 pe-3 py-2 text-sm"
            placeholder="Search by name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <Spinner />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-beige-100 text-xs text-brown-500">
                <th className="py-2.5 text-start">Name</th>
                <th className="py-2.5 text-start">Phone</th>
                <th className="py-2.5 text-start">Orders</th>
                <th className="py-2.5 text-start">Saved Addresses</th>
                <th className="py-2.5 text-start">Last Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige-100">
              {customers.map((c) => (
                <tr key={c._id}>
                  <td className="py-3 font-bold text-brown-900">{c.name}</td>
                  <td className="py-3">{c.phone}{c.altPhone ? ` / ${c.altPhone}` : ''}</td>
                  <td className="py-3 font-semibold">{c.totalOrders}</td>
                  <td className="py-3 text-xs text-brown-500">
                    {c.addresses?.[0]?.street || '—'}
                  </td>
                  <td className="py-3 text-xs text-brown-500">{formatDate(c.lastOrderAt, true)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
