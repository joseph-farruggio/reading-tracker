'use client';

import Link from 'next/link';
import { CsvImport } from '@/components/CsvImport';
import { useAuth } from '@/lib/auth';

export default function AccountPage() {
  const { user, isAuthenticated, ready, logout } = useAuth();

  return (
    <div className="px-6 pt-14 pb-8 space-y-8">
      <div className="space-y-2 animate-fade-up">
        <h1 className="font-display text-3xl text-ink dark:text-cream">Account</h1>
        {ready && isAuthenticated ? (
          <p className="text-sm text-muted">{user?.email || user?.name}</p>
        ) : (
          <p className="text-sm text-muted">
            Import works as a guest on this phone.{' '}
            <Link href="/login" className="text-sage font-medium">
              Sign in
            </Link>{' '}
            to keep a library across devices.
          </p>
        )}
      </div>

      <CsvImport />

      {ready && isAuthenticated && (
        <button
          type="button"
          onClick={() => logout()}
          className="w-full py-3 text-sm text-muted hover:text-ink dark:hover:text-cream"
        >
          Sign out
        </button>
      )}
    </div>
  );
}
