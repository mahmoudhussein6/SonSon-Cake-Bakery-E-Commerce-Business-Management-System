import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  align?: 'start' | 'center';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = 'start',
  className,
}: SectionHeadingProps) {
  const isCentered = align === 'center';

  return (
    <div
      className={cn(
        'mb-6 sm:mb-8 flex flex-col gap-3',
        isCentered ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between',
        className
      )}
    >
      <div className={cn('space-y-1.5', isCentered && 'max-w-2xl')}>
        {eyebrow && (
          <span className="inline-block rounded-full bg-blush-100/90 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-blush-500">
            {eyebrow}
          </span>
        )}
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-brown-900 leading-tight">
          {title}
        </h2>
        {description && (
          <p className="text-sm text-brown-600 leading-relaxed max-w-xl">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
