'use client';

import React from 'react';

export type ButtonVariant =
  | 'primary'
  | 'contrast'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'dangerOutline'
  | 'dangerGhost';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-brand text-white hover:bg-brand-hover active:bg-brand-active border border-transparent shadow-xs',
  contrast:
    'bg-contrast-bg text-contrast-ink hover:bg-contrast-hover active:bg-contrast-active border border-transparent shadow-xs',
  secondary:
    'bg-brand-soft text-brand-ink hover:bg-brand-soft-hover active:bg-brand-soft-active border border-brand-soft-border',
  outline:
    'bg-app-surface text-app-ink hover:bg-app-subtle active:bg-app-muted border border-app-border-strong',
  ghost:
    'bg-transparent text-app-muted-ink hover:bg-app-muted hover:text-app-ink border border-transparent',
  danger:
    'bg-danger text-white hover:bg-danger-hover active:bg-danger-active border border-transparent shadow-xs',
  dangerOutline:
    'bg-app-surface text-danger-ink hover:bg-danger-soft border border-app-border-strong hover:border-danger-border',
  dangerGhost:
    'bg-transparent text-danger-ink hover:bg-danger-soft border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-3 py-1.5 text-sm gap-1.5 rounded-lg',
  md: 'min-h-[44px] px-4 py-2 text-sm gap-2 rounded-xl',
  lg: 'min-h-[48px] px-5 py-2.5 text-base gap-2 rounded-xl',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = 'primary',
      size = 'md',
      type = 'button',
      loading = false,
      disabled,
      leftIcon,
      rightIcon,
      className = '',
      children,
      ...props
    },
    ref,
  ) {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={`inline-flex items-center justify-center font-medium transition-colors duration-150 cursor-pointer select-none disabled:opacity-55 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
        {...props}
      >
        {loading ? (
          <span
            aria-hidden="true"
            className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        ) : (
          leftIcon && <span className="shrink-0 inline-flex">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!loading && rightIcon && (
          <span className="shrink-0 inline-flex">{rightIcon}</span>
        )}
      </button>
    );
  },
);
