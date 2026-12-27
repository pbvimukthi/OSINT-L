'use client';

import React from 'react';
import { ChevronDown } from 'lucide-react';

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  function Select({ error, className = '', children, ...props }, ref) {
    return (
      <div className="relative w-full">
        <select
          ref={ref}
          aria-invalid={error ? true : undefined}
          className={`w-full min-h-[44px] appearance-none rounded-xl border bg-app-surface pl-3.5 pr-10 py-2.5 text-app-ink transition-colors duration-150 cursor-pointer ${
            error
              ? 'border-danger focus:border-danger'
              : 'border-app-border-strong hover:border-app-border-hover focus:border-brand'
          } ${className}`}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-app-secondary"
        />
      </div>
    );
  },
);
