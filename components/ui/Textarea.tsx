'use client';

import React from 'react';

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ error, className = '', ...props }, ref) {
    return (
      <textarea
        ref={ref}
        aria-invalid={error ? true : undefined}
        className={`w-full min-h-[120px] resize-y rounded-xl border bg-app-surface px-3.5 py-3 text-app-ink placeholder:text-app-placeholder transition-colors duration-150 ${
          error
            ? 'border-danger focus:border-danger'
            : 'border-app-border-strong hover:border-app-border-hover focus:border-brand'
        } ${className}`}
        {...props}
      />
    );
  },
);
