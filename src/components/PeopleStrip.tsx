'use client';

import Link from 'next/link';
import { Person } from '@/lib/social/types';

export function PeopleStrip({ people, activeId }: { people: Person[]; activeId: string }) {
  return (
    <div className="flex gap-5 overflow-x-auto no-scrollbar -mx-1 px-1 py-1">
      {people.map((person) => {
        const active = person.id === activeId;
        return (
          <Link
            key={person.id}
            href={`/people/${person.id}`}
            className="flex flex-col items-center gap-2 min-w-[56px] shrink-0"
          >
            <span
              className={`
                relative flex h-12 w-12 items-center justify-center rounded-full
                font-display text-lg
                transition-all duration-300
                ${active
                  ? 'bg-ink text-cream dark:bg-cream dark:text-ink ring-2 ring-sage ring-offset-2 ring-offset-[var(--bg)]'
                  : 'bg-parchment/80 dark:bg-white/8 text-ink dark:text-cream'
                }
              `}
            >
              {person.avatarUrl ? (
                <img
                  src={person.avatarUrl}
                  alt=""
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                person.initial
              )}
            </span>
            <span
              className={`text-[11px] tracking-wide ${active ? 'text-ink dark:text-cream font-medium' : 'text-muted'}`}
            >
              {person.name}
            </span>
            {person.watching && (
              <span className="text-[10px] text-muted/80">watching</span>
            )}
          </Link>
        );
      })}
      <Link
        href="/people/invite"
        className="flex flex-col items-center gap-2 min-w-[56px] shrink-0"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-parchment/80 dark:bg-white/8 text-muted">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        </span>
        <span className="text-[11px] tracking-wide text-muted">Invite</span>
      </Link>
    </div>
  );
}
