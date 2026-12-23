'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { PeopleStrip } from '@/components/PeopleStrip';
import { HouseBookSheet } from '@/components/HouseBookSheet';
import { HouseCover } from '@/components/HouseCover';
import { getPeople, getPersonLibrary, rememberLastHouse } from '@/lib/social/people';
import {
  getBookshelf,
  getNightstand,
  getRecentlyFinished,
  houseTitle,
  isLiveTonight,
} from '@/lib/social/rooms';
import { SocialBook } from '@/lib/social/types';

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(emptySubscribe, () => true, () => false);
}

export function HouseView({ personId }: { personId: string }) {
  const mounted = useIsClient();
  const [selected, setSelected] = useState<SocialBook | null>(null);

  useEffect(() => {
    if (!mounted) return;
    if (getPersonLibrary(personId)) rememberLastHouse(personId);
  }, [mounted, personId]);

  if (!mounted) {
    return (
      <div className="px-6 pt-16">
        <p className="font-display text-lg italic text-muted">Opening a house…</p>
      </div>
    );
  }

  const people = getPeople();
  const library = getPersonLibrary(personId);

  const person = library?.person;
  const books = library?.books ?? [];
  const nightstand = getNightstand(books);
  const recentlyFinished = getRecentlyFinished(books);
  const bookshelf = getBookshelf(books);

  return (
    <div className="px-6 pt-12 space-y-10">
      <PeopleStrip people={people} activeId={person?.id ?? personId} />

      {person ? (
        <>
          <h1 className="font-display text-3xl text-ink dark:text-cream animate-fade-up">
            {houseTitle(person.name)}
          </h1>

          <section className="space-y-4 animate-fade-up stagger-1">
            <h2 className="font-display text-lg text-muted-dark dark:text-muted">
              Nightstand
            </h2>
            {nightstand.length === 0 ? (
              <p className="text-muted font-display italic text-sm">
                Nothing on the nightstand
              </p>
            ) : (
              <div className="flex justify-center gap-3">
                {nightstand.map((book) => (
                  <div key={book.id} className="shrink-0">
                    <HouseCover
                      book={book}
                      size="nightstand"
                      live={isLiveTonight(book.lastLoggedAt)}
                      onSelect={setSelected}
                    />
                  </div>
                ))}
              </div>
            )}
          </section>

          {recentlyFinished.length > 0 && (
            <section className="space-y-4 animate-fade-up stagger-2">
              <h2 className="font-display text-lg text-muted-dark dark:text-muted">
                Recently finished
              </h2>
              <div className="grid grid-cols-3 gap-4">
                {recentlyFinished.map((book) => (
                  <div key={book.id}>
                    <HouseCover book={book} size="recent" onSelect={setSelected} />
                    {book.reaction && (
                      <p className="mt-2 font-display text-[13px] italic text-muted leading-snug line-clamp-2">
                        {book.reaction}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-4 animate-fade-up stagger-3">
            <h2 className="font-display text-lg text-muted-dark dark:text-muted">
              Bookshelf
            </h2>
            {bookshelf.length === 0 ? (
              <p className="text-muted font-display italic text-sm">
                An empty shelf
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                {bookshelf.map((book) => (
                  <HouseCover
                    key={book.id}
                    book={book}
                    size="shelf"
                    onSelect={setSelected}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      ) : (
        <p className="font-display text-lg italic text-muted animate-fade-up">
          They’re not in your people.
        </p>
      )}

      {selected && (
        <HouseBookSheet book={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
