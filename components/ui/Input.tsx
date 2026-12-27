'use client';

import React from 'react';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input({ error, className = '', readOnly, ...props }, ref) {
    return (
      <input
        ref={ref}
        readOnly={readOnly}
        aria-invalid={error ? true : undefined}
        className={`w-full min-h-[44px] rounded-xl border px-3.5 py-2.5 text-app-ink placeholder:text-app-placeholder transition-colors duration-150 ${
          readOnly
            ? 'bg-app-muted border-app-border text-app-muted-ink cursor-default'
            : 'bg-app-surface border-app-border-strong hover:border-app-border-hover focus:border-brand'
        } ${
          error ? 'border-danger focus:border-danger' : ''
        } ${className}`}
        {...props}
      />
    );
  },
);
