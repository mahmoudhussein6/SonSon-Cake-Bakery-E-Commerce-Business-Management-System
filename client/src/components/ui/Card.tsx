import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-beige-100 bg-white p-5 shadow-[var(--shadow-card)]',
        className
      )}
    >
      {children}
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 py-14', className)} role="status" aria-live="polite">
      <div className="relative flex items-center justify-center">
        <div className="absolute h-20 w-20 animate-ping rounded-full bg-blush-200/50" style={{ animationDuration: '1.8s' }} />
        <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-blush-200 bg-blush-50 shadow-[var(--shadow-soft)]">
          <img
            src="/images/brand-character.jpg"
            alt="SonSon Cake & Bakery"
            className="h-full w-full object-cover animate-pulse"
          />
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-blush-400 animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="h-2 w-2 rounded-full bg-blush-400 animate-bounce" style={{ animationDelay: '150ms' }} />
        <span className="h-2 w-2 rounded-full bg-blush-400 animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
      <span className="font-display text-xs font-semibold text-brown-600">
        SonSon Cake &amp; Bakery
      </span>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-beige-300 bg-beige-50/50 px-6 py-14 text-center">
      {icon && <div className="mb-3 text-brown-500">{icon}</div>}
      <h3 className="text-base font-bold text-brown-900">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm text-brown-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
