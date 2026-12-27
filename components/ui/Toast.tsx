'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react';

export type ToastTone = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
  durationMs: number;
}

export interface ToastInput {
  title: string;
  description?: string;
  tone?: ToastTone;
  durationMs?: number;
}

interface ToastContextValue {
  showToast: (input: ToastInput) => string;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TONE_STYLES: Record<
  ToastTone,
  { border: string; iconBg: string; iconColor: string; Icon: React.ElementType }
> = {
  success: {
    border: 'border-app-border',
    iconBg: 'bg-brand-soft',
    iconColor: 'text-brand',
    Icon: CheckCircle2,
  },
  error: {
    border: 'border-danger-border',
    iconBg: 'bg-danger-soft',
    iconColor: 'text-danger-ink',
    Icon: AlertCircle,
  },
  warning: {
    border: 'border-warning-border',
    iconBg: 'bg-warning-soft',
    iconColor: 'text-warning-ink',
    Icon: AlertTriangle,
  },
  info: {
    border: 'border-app-border',
    iconBg: 'bg-app-muted',
    iconColor: 'text-app-ink',
    Icon: Info,
  },
};

function announceScreenReader(message: string) {
  if (typeof document === 'undefined') return;
  const docWithNotify = document as Document & {
    ariaNotify?: (msg: string, options?: { priority?: string }) => void;
  };
  if (typeof docWithNotify.ariaNotify === 'function') {
    docWithNotify.ariaNotify(message, { priority: 'normal' });
  }
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const pausedIdsRef = useRef<Set<string>>(new Set());
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    pausedIdsRef.current.delete(id);
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const scheduleDismiss = useCallback(
    (id: string, ms: number) => {
      if (ms <= 0) return;
      const existing = timersRef.current.get(id);
      if (existing) clearTimeout(existing);
      const timer = setTimeout(() => {
        if (!pausedIdsRef.current.has(id)) {
          dismissToast(id);
        }
      }, ms);
      timersRef.current.set(id, timer);
    },
    [dismissToast],
  );

  const showToast = useCallback(
    ({ title, description, tone = 'success', durationMs = 4500 }: ToastInput) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const item: ToastItem = { id, title, description, tone, durationMs };

      setToasts((prev) => [...prev.slice(-3), item]);
      const fullMessage = description ? `${title}. ${description}` : title;
      announceScreenReader(fullMessage);
      setLiveAnnouncement(fullMessage);
      scheduleDismiss(id, durationMs);
      return id;
    },
    [scheduleDismiss],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}

      {/* Centralized fallback ARIA live region for screen readers */}
      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* Consistent notification region */}
      <div
        role="region"
        aria-label="Notifications"
        className="pointer-events-none fixed bottom-4 right-4 left-4 sm:left-auto z-50 flex flex-col items-end gap-2.5 sm:w-full sm:max-w-sm"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const style = TONE_STYLES[toast.tone];
            const Icon = style.Icon;
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.18 }}
                onMouseEnter={() => {
                  pausedIdsRef.current.add(toast.id);
                }}
                onMouseLeave={() => {
                  pausedIdsRef.current.delete(toast.id);
                  scheduleDismiss(toast.id, 2000);
                }}
                onFocus={() => {
                  pausedIdsRef.current.add(toast.id);
                }}
                onBlur={() => {
                  pausedIdsRef.current.delete(toast.id);
                  scheduleDismiss(toast.id, 2000);
                }}
                className={`pointer-events-auto w-full rounded-2xl border bg-app-surface p-4 shadow-lg ${style.border}`}
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${style.iconBg} ${style.iconColor}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-app-ink">
                      {toast.title}
                    </p>
                    {toast.description && (
                      <p className="mt-0.5 text-xs leading-relaxed text-app-secondary">
                        {toast.description}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => dismissToast(toast.id)}
                    aria-label={`Dismiss notification: ${toast.title}`}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-app-secondary hover:bg-app-muted hover:text-app-ink transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider.');
  }
  return ctx;
}
