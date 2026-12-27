import React from 'react';
import type { Metadata } from 'next';
import { RecordsDirectory } from '@/components/records/RecordsDirectory';

export const metadata: Metadata = {
  title: 'My Records',
  description: 'Browse, search, backup, and manage your saved CV profiles.',
};

export default function RecordsPage() {
  return <RecordsDirectory />;
}
