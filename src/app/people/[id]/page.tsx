'use client';

import { Suspense, use } from 'react';
import { HouseView } from '@/components/HouseView';

function PersonPageContent({ id }: { id: string }) {
  return <HouseView personId={id} />;
}

function PersonPageWrapper({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <PersonPageContent id={id} />;
}

function LoadingFallback() {
  return (
    <div className="px-6 pt-16">
      <p className="font-display text-lg italic text-muted">Loading…</p>
    </div>
  );
}

export default function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <PersonPageWrapper params={params} />
    </Suspense>
  );
}
