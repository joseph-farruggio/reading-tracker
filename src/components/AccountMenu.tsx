'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth';

export function AccountMenu() {
  const { user, isAuthenticated, ready } = useAuth();

  if (!ready) {
    return <span className="inline-block h-9 w-9" aria-hidden />;
  }

  if (!isAuthenticated) {
    return (
      <Link
        href="/login"
        className="inline-flex h-9 items-center text-sm font-medium text-sage"
      >
        Sign in
      </Link>
    );
  }

  const initial = (user?.name || user?.email || 'R').slice(0, 1).toUpperCase();

  return (
    <Link
      href="/account"
      className="inline-flex h-9 w-9 items-center justify-center"
      title={user?.email ? `Account · ${user.email}` : 'Account'}
      aria-label="Account"
    >
      {user?.avatar ? (
        <img
          src={user.avatar}
          alt=""
          className="h-8 w-8 rounded-full object-cover ring-1 ring-black/10 dark:ring-white/10"
        />
      ) : (
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-parchment dark:bg-white/10 font-display text-sm text-ink dark:text-cream ring-1 ring-black/10 dark:ring-white/10">
          {initial}
        </span>
      )}
    </Link>
  );
}
