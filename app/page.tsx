import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { CVForm } from '@/components/form/CVForm';

export const metadata: Metadata = {
  title: 'Create CV',
  description: 'Create and export CVs or save them to your local records.',
};

export default function CreateCVPage() {
  return (
    <Suspense
      fallback={
        <div className="surface-card rounded-2xl p-10 text-center text-sm text-app-secondary">
          Loading CV workspace...
        </div>
      }
    >
      <CVForm />
    </Suspense>
  );
}
