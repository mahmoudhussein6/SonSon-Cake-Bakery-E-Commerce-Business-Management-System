import type { InputHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  rightSlot?: ReactNode;
}

export function Input({ label, error, hint, className, id, ...props }: InputProps) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-brown-800">
          {label}
          {props.required && <span className="text-blush-500 ms-1">*</span>}
        </label>
      )}
      <input
        id={id}
        className={cn(
          'w-full rounded-xl border border-beige-200 bg-white px-3.5 py-2.5 text-sm text-brown-900 placeholder:text-brown-500/50 transition focus:border-blush-400 focus:outline-none focus:ring-2 focus:ring-blush-200',
          error && 'border-red-400 focus:border-red-400 focus:ring-red-100',
          className
        )}
        {...props}
      />
      {hint && !error && <p className="text-xs text-brown-500">{hint}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
