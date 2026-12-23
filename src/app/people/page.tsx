'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getDefaultPersonId, getLastHouseId, getPeople } from '@/lib/social/people';

export default function PeopleIndex() {
  const router = useRouter();

  useEffect(() => {
    const last = getLastHouseId();
    const people = getPeople();
    const id = people.some((person) => person.id === last) ? last! : getDefaultPersonId();
    router.replace(`/people/${id}`);
  }, [router]);

  return (
    <div className="px-6 pt-16">
      <p className="font-display text-lg italic text-muted">Opening a house…</p>
    </div>
  );
}
