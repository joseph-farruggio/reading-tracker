'use client';

import { Suspense, use } from 'react';
import { HouseView } from '@/components/HouseView';

function HousePageContent({ id }: { id: string }) {
  return <HouseView personId={id} />;
}

function HousePageWrapper({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <HousePageContent id={id} />;
}

function LoadingFallback() {
  return (
    <div className="px-6 pt-16">
      <p className="font-display text-lg italic text-muted">Opening a house…</p>
    </div>
  );
}

export default function HousePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <HousePageWrapper params={params} />
    </Suspense>
  );
}
