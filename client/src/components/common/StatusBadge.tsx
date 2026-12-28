import { useTranslation } from 'react-i18next';
import { cn } from '../../utils/cn';

const statusStyles: Record<string, string> = {
  new: 'bg-blush-100 text-blush-500 border-blush-200',
  confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  preparing: 'bg-amber-50 text-amber-700 border-amber-200',
  ready: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  out_for_delivery: 'bg-purple-50 text-purple-700 border-purple-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  completed: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
  unpaid: 'bg-stone-100 text-stone-700 border-stone-200',
  pending_verification: 'bg-amber-50 text-amber-800 border-amber-300',
  partially_paid: 'bg-sky-50 text-sky-700 border-sky-200',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
  refunded: 'bg-rose-50 text-rose-700 border-rose-200',
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const { t } = useTranslation();
  const label = t(`status.${status}`, { defaultValue: status.replace(/_/g, ' ') });
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize whitespace-nowrap',
        statusStyles[status] || 'bg-beige-100 text-brown-700 border-beige-200',
        className
      )}
    >
      {label}
    </span>
  );
}
