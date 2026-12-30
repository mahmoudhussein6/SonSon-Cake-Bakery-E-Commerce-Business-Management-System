import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn';

interface CollapsibleSectionProps {
  title: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
  className?: string;
}

/**
 * Accessible collapsible section for mobile-friendly admin details and expandable lists.
 */
export function CollapsibleSection({
  title,
  defaultOpen = true,
  children,
  className,
}: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={cn('rounded-2xl border border-beige-200 bg-white overflow-hidden', className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-start text-sm font-bold text-brown-900 hover:bg-beige-50/70 transition cursor-pointer"
      >
        <span className="flex-1 min-w-0">{title}</span>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-brown-500 transition-transform duration-200',
            open && 'rotate-180'
          )}
        />
      </button>
      {open && <div className="border-t border-beige-100 px-4 py-3">{children}</div>}
    </div>
  );
}
