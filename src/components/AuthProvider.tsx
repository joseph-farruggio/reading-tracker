'use client';

import { ReactNode, useCallback, useEffect, useState } from 'react';
import {
  AuthError,
  MissingIdentityError,
  getSettings,
  getUser,
  handleAuthCallback,
  login as identityLogin,
  logout as identityLogout,
  oauthLogin,
  onAuthChange,
  signup as identitySignup,
} from '@netlify/identity';
import type { User as IdentityUser } from '@netlify/identity';
import { AuthContext, toAppUser } from '@/lib/auth';
import { User } from '@/lib/types';
import {
  getLocalBooks,
  getLocalSessions,
  hasLocalLibrary,
  markLocalMigrated,
  setRemoteMode,
  wasLocalMigrated,
} from '@/lib/store';
import { migrateLocalLibrary } from '@/lib/remote';

const AUTH_HASH_PATTERN = /^#(confirmation_token|recovery_token|invite_token|email_change_token|access_token)=/;

function mapUser(identityUser: IdentityUser | null): User | null {
  if (!identityUser) return null;
  return toAppUser(identityUser);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [processing, setProcessing] = useState(
    () => typeof window !== 'undefined' && AUTH_HASH_PATTERN.test(window.location.hash),
  );
  const [identityAvailable, setIdentityAvailable] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [callbackError, setCallbackError] = useState<string | null>(null);

  const applyUser = useCallback(async (identityUser: IdentityUser | null) => {
    const next = mapUser(identityUser);
    setRemoteMode(Boolean(next));
    setUser(next);
    if (!next) return;

    try {
      await fetch('/api/me', { method: 'POST', credentials: 'include' });
    } catch {
      // Identity can be on before the first database deploy.
    }

    if (hasLocalLibrary() && !wasLocalMigrated()) {
      try {
        await migrateLocalLibrary(getLocalBooks(), getLocalSessions());
        markLocalMigrated();
      } catch (err) {
        console.error('Failed to migrate local library', err);
      }
    }
  }, []);

  useEffect(() => {
    let unsubscribe = () => {};
    let cancelled = false;

    const boot = async () => {
      try {
        const settings = await getSettings();
        if (!cancelled) {
          setIdentityAvailable(true);
          setGoogleEnabled(Boolean(settings.providers.google));
        }
      } catch (err) {
        if (err instanceof MissingIdentityError) {
          setIdentityAvailable(false);
        } else {
          setIdentityAvailable(false);
        }
      }

      try {
        if (typeof window !== 'undefined' && AUTH_HASH_PATTERN.test(window.location.hash)) {
          const result = await handleAuthCallback();
          if (result?.type === 'recovery') {
            window.location.replace('/login?reset=1');
            return;
          }
        }
      } catch (err) {
        const message = err instanceof AuthError ? err.message : 'Could not finish signing in.';
        if (!cancelled) setCallbackError(message);
      } finally {
        if (!cancelled) setProcessing(false);
      }

      try {
        const current = await getUser();
        if (!cancelled) await applyUser(current);
      } catch {
        if (!cancelled) await applyUser(null);
      } finally {
        if (!cancelled) setReady(true);
      }
    };

    unsubscribe = onAuthChange((_event, identityUser) => {
      void applyUser(identityUser);
    });

    void boot();
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [applyUser]);

  const login = useCallback(async (email: string, password: string) => {
    const identityUser = await identityLogin(email, password);
    await applyUser(identityUser);
  }, [applyUser]);

  const signup = useCallback(async (email: string, password: string, name?: string) => {
    const identityUser = await identitySignup(email, password, name ? { full_name: name } : undefined);
    await applyUser(identityUser);
  }, [applyUser]);

  const loginWithGoogle = useCallback(() => {
    oauthLogin('google');
  }, []);

  const logout = useCallback(async () => {
    await identityLogout();
    setRemoteMode(false);
    setUser(null);
  }, []);

  if (processing) {
    return (
      <div className="px-6 pt-24 text-center">
        <p className="font-display text-lg italic text-muted">Signing you in…</p>
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        ready,
        identityAvailable,
        googleEnabled,
        login,
        signup,
        loginWithGoogle,
        logout,
      }}
    >
      {callbackError && (
        <p className="px-6 pt-4 text-center text-sm text-ember">{callbackError}</p>
      )}
      {children}
    </AuthContext.Provider>
  );
}
