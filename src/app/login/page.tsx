'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AuthError, MissingIdentityError } from '@netlify/identity';
import { useAuth } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const { login, signup, loginWithGoogle, googleEnabled, identityAvailable, isAuthenticated } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isAuthenticated) router.replace('/');
  }, [isAuthenticated, router]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === 'signup') {
        await signup(email, password, name);
      } else {
        await login(email, password);
      }
      // Full load so Identity cookies are sent on the next request.
      window.location.assign('/');
    } catch (err) {
      if (err instanceof MissingIdentityError) {
        setError('Identity is not enabled on this site yet.');
      } else if (err instanceof AuthError) {
        setError(err.message);
      } else {
        setError('Could not sign in. Try again.');
      }
      setBusy(false);
    }
  };

  return (
    <div className="px-6 pt-16 space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl text-ink dark:text-cream">
          {mode === 'login' ? 'Welcome back' : 'Create an account'}
        </h1>
        <p className="text-sm text-muted">
          Signed-in libraries sync across devices. Guests stay on this phone.
        </p>
      </div>

      {!identityAvailable && (
        <p className="text-sm text-ember">
          Netlify Identity is not enabled yet. Enable it at{' '}
          <a className="underline" href="https://app.netlify.com/projects/leggo-app/identity" target="_blank" rel="noreferrer">
            Project Identity settings
          </a>
          .
        </p>
      )}

      {googleEnabled && (
        <button
          type="button"
          onClick={loginWithGoogle}
          className="w-full py-4 rounded-2xl font-medium bg-[var(--bg-elevated)] border border-[var(--border)] text-ink dark:text-cream"
        >
          Continue with Google
        </button>
      )}

      {!googleEnabled && identityAvailable && (
        <p className="text-xs text-muted">
          Google login appears here after you add a Google OAuth client in Identity → External providers.
        </p>
      )}

      <form onSubmit={onSubmit} className="space-y-3">
        {mode === 'signup' && (
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your name"
            className="w-full px-4 py-3.5 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl text-ink dark:text-cream placeholder:text-muted/60 focus:outline-none focus:border-sage/40"
          />
        )}
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email"
          required
          className="w-full px-4 py-3.5 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl text-ink dark:text-cream placeholder:text-muted/60 focus:outline-none focus:border-sage/40"
        />
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Password"
          required
          minLength={6}
          className="w-full px-4 py-3.5 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl text-ink dark:text-cream placeholder:text-muted/60 focus:outline-none focus:border-sage/40"
        />
        {error && <p className="text-sm text-ember">{error}</p>}
        <button
          type="submit"
          disabled={busy || !identityAvailable}
          className="w-full py-4 rounded-2xl font-medium bg-ink dark:bg-cream text-cream dark:text-ink disabled:opacity-50"
        >
          {busy ? 'Working…' : mode === 'login' ? 'Sign in' : 'Create account'}
        </button>
      </form>

      <button
        type="button"
        onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
        className="w-full text-sm text-sage"
      >
        {mode === 'login' ? 'Need an account? Sign up' : 'Have an account? Sign in'}
      </button>

      <Link href="/" className="block text-center text-sm text-muted">
        Continue as guest
      </Link>
      <Link href="/account" className="block text-center text-sm text-sage">
        Import a Goodreads CSV
      </Link>
    </div>
  );
}
