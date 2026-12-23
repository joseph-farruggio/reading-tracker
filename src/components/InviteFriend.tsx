'use client';

import { useState } from 'react';
import { createInvite, followByQuery } from '@/lib/remote';

export function InviteFriend({ onFollowed }: { onFollowed?: (id: string) => void }) {
  const [query, setQuery] = useState('');
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleFollow = async () => {
    const value = query.trim();
    if (!value) return;
    setBusy(true);
    setError(null);
    try {
      const payload = value.includes('@') ? { email: value } : { username: value };
      const result = await followByQuery(payload);
      onFollowed?.(result.id);
      setQuery('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not follow that person');
    } finally {
      setBusy(false);
    }
  };

  const handleInvite = async () => {
    setBusy(true);
    setError(null);
    try {
      const result = await createInvite();
      setInviteUrl(result.url);
      await navigator.clipboard.writeText(result.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create an invite');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <p className="text-muted font-display italic">
        Invite a friend. You’ll see their currently reading, recently finished, and bookshelf.
      </p>

      <div className="space-y-3">
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Email or username"
          className="w-full px-4 py-3.5 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl text-ink dark:text-cream placeholder:text-muted/60 focus:outline-none focus:border-sage/40"
        />
        <button
          type="button"
          onClick={handleFollow}
          disabled={busy || !query.trim()}
          className="w-full py-3.5 rounded-xl font-medium bg-ink dark:bg-cream text-cream dark:text-ink disabled:opacity-50"
        >
          Follow
        </button>
      </div>

      <button
        type="button"
        onClick={handleInvite}
        disabled={busy}
        className="w-full py-3.5 rounded-xl font-medium text-sage bg-sage/8 disabled:opacity-50"
      >
        {copied ? 'Invite link copied' : 'Copy invite link'}
      </button>

      {inviteUrl && (
        <p className="text-xs text-muted break-all">{inviteUrl}</p>
      )}
      {error && (
        <p className="text-sm text-ember">{error}</p>
      )}
    </div>
  );
}
