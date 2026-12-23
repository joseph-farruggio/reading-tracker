'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { InviteFriend } from '@/components/InviteFriend';
import { useAuth } from '@/lib/auth';

export default function InvitePage() {
  const router = useRouter();
  const { isAuthenticated, ready } = useAuth();

  if (!ready) {
    return (
      <div className="px-6 pt-16">
        <p className="font-display text-lg italic text-muted">Loading…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="px-6 pt-16 space-y-5">
        <h1 className="font-display text-3xl text-ink dark:text-cream">Invite a friend</h1>
        <p className="text-muted font-display italic">
          Sign in to invite someone you already trust.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center justify-center w-full py-4 rounded-2xl font-medium bg-ink dark:bg-cream text-cream dark:text-ink"
        >
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="px-6 pt-16 space-y-6">
      <h1 className="font-display text-3xl text-ink dark:text-cream">Invite a friend</h1>
      <InviteFriend onFollowed={(id) => router.replace(`/people/${id}`)} />
    </div>
  );
}
