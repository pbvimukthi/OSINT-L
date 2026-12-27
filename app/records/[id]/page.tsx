import React from 'react';
import type { Metadata } from 'next';
import { RecordProfileView } from '@/components/records/RecordProfileView';

export const metadata: Metadata = {
  title: 'Record Profile',
  description: 'Full local CV profile view.',
};

export default async function RecordProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <RecordProfileView recordId={id} />;
}
