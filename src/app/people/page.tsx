'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { HouseView } from '@/components/HouseView';
import { useAuth } from '@/lib/auth';
import { acceptInvite } from '@/lib/remote';
import { getLastPersonId, getPeople } from '@/lib/social/people';

function PeopleIndexInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, ready } = useAuth();
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviteDone, setInviteDone] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const token = searchParams.get('invite');
    if (!token || !isAuthenticated || inviteDone) return;

    let cancelled = false;
    acceptInvite(token)
      .then((result) => {
        if (cancelled) return;
        setInviteDone(true);
        router.replace(`/people/${result.id}`);
      })
      .catch((err) => {
        if (cancelled) return;
        setInviteError(err instanceof Error ? err.message : 'Invite could not be accepted');
        setInviteDone(true);
      });

    return () => {
      cancelled = true;
    };
  }, [ready, isAuthenticated, searchParams, inviteDone, router]);

  useEffect(() => {
    if (!ready || !isAuthenticated) return;
    if (searchParams.get('invite') && !inviteDone) return;

    let cancelled = false;
    getPeople().then((people) => {
      if (cancelled || people.length === 0) return;
      const last = getLastPersonId();
      const id = people.some((person) => person.id === last) ? last! : people[0].id;
      router.replace(`/people/${id}`);
    });
    return () => {
      cancelled = true;
    };
  }, [ready, isAuthenticated, searchParams, inviteDone, router]);

  return (
    <>
      {inviteError && (
        <p className="px-6 pt-4 text-center text-sm text-ember">{inviteError}</p>
      )}
      <HouseView />
    </>
  );
}

export default function PeopleIndex() {
  return (
    <Suspense fallback={
      <div className="px-6 pt-16">
        <p className="font-display text-lg italic text-muted">Loading…</p>
      </div>
    }>
      <PeopleIndexInner />
    </Suspense>
  );
}
