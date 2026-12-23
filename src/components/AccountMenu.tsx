'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth';

export function AccountMenu() {
  const { user, isAuthenticated, logout, ready } = useAuth();

  if (!ready) return null;

  if (!isAuthenticated) {
    return (
      <Link
        href="/login"
        className="text-sm font-medium text-sage"
      >
        Sign in
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => logout()}
      className="flex items-center gap-2 text-sm text-muted"
      title={`Signed in as ${user?.email}`}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-parchment dark:bg-white/10 font-display text-ink dark:text-cream">
        {user?.avatar ? (
          <img src={user.avatar} alt="" className="h-full w-full rounded-full object-cover" />
        ) : (
          (user?.name || 'R').slice(0, 1).toUpperCase()
        )}
      </span>
      Sign out
    </button>
  );
}
