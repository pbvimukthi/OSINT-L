'use client';

import React from 'react';
import { MotionConfig } from 'framer-motion';
import { ToastProvider } from '@/components/ui/Toast';
import { CVDraftProvider } from './CVDraftContext';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <CVDraftProvider>{children}</CVDraftProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
