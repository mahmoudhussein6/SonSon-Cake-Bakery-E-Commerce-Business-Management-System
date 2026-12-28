import type { SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, className, id, ...props }: TextareaProps) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-brown-800">
          {label}
          {props.required && <span className="text-blush-500 ms-1">*</span>}
        </label>
      )}
      <textarea
        id={id}
        className={cn(
          'w-full rounded-xl border border-beige-200 bg-white px-3.5 py-2.5 text-sm text-brown-900 placeholder:text-brown-500/50 transition focus:border-blush-400 focus:outline-none focus:ring-2 focus:ring-blush-200',
          error && 'border-red-400',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export function Select({ label, error, className, id, children, ...props }: SelectProps) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-brown-800">
          {label}
          {props.required && <span className="text-blush-500 ms-1">*</span>}
        </label>
      )}
      <select
        id={id}
        className={cn(
          'w-full rounded-xl border border-beige-200 bg-white px-3.5 py-2.5 text-sm text-brown-900 transition focus:border-blush-400 focus:outline-none focus:ring-2 focus:ring-blush-200',
          error && 'border-red-400',
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
