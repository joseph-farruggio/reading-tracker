'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { PeopleStrip } from '@/components/PeopleStrip';
import { HouseBookSheet } from '@/components/HouseBookSheet';
import { HouseCover } from '@/components/HouseCover';
import { getPeople, getPersonLibrary, rememberLastHouse } from '@/lib/social/people';
import {
  filterBookshelf,
  getBookshelf,
  getBookshelfGenres,
  getCurrentlyReading,
  getRecentlyFinished,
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
  const [genre, setGenre] = useState<string | 'all'>('all');

  useEffect(() => {
    if (!mounted) return;
    if (getPersonLibrary(personId)) rememberLastHouse(personId);
  }, [mounted, personId]);

  if (!mounted) {
    return (
      <div className="px-6 pt-16">
        <p className="font-display text-lg italic text-muted">Loading…</p>
      </div>
    );
  }

  const people = getPeople();
  const library = getPersonLibrary(personId);

  const person = library?.person;
  const books = library?.books ?? [];
  const currentlyReading = getCurrentlyReading(books);
  const recentlyFinished = getRecentlyFinished(books);
  const bookshelf = getBookshelf(books);
  const genres = getBookshelfGenres(books);
  const activeGenre = genre === 'all' || genres.includes(genre) ? genre : 'all';
  const visibleShelf = filterBookshelf(books, activeGenre);

  return (
    <div className="px-6 pt-12 space-y-10">
      <PeopleStrip people={people} activeId={person?.id ?? personId} />

      {person ? (
        <>
          <h1 className="font-display text-3xl text-ink dark:text-cream animate-fade-up">
            {person.name}
          </h1>

          <section className="space-y-4 animate-fade-up stagger-1">
            <h2 className="font-display text-lg text-muted-dark dark:text-muted">
              Currently reading
            </h2>
            {currentlyReading.length === 0 ? (
              <p className="text-muted font-display italic text-sm">
                No books in progress
              </p>
            ) : (
              <div className="flex justify-center gap-3">
                {currentlyReading.map((book) => (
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
                No finished books
              </p>
            ) : (
              <>
                {genres.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1">
                    <GenrePill
                      label="All"
                      active={activeGenre === 'all'}
                      onClick={() => setGenre('all')}
                    />
                    {genres.map((name) => (
                      <GenrePill
                        key={name}
                        label={name}
                        active={activeGenre === name}
                        onClick={() => setGenre(name)}
                      />
                    ))}
                  </div>
                )}
                {visibleShelf.length === 0 ? (
                  <p className="text-muted font-display italic text-sm">
                    No books in this genre
                  </p>
                ) : (
                  <div className="grid grid-cols-3 gap-3">
                    {visibleShelf.map((book) => (
                      <HouseCover
                        key={book.id}
                        book={book}
                        size="shelf"
                        onSelect={setSelected}
                      />
                    ))}
                  </div>
                )}
              </>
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

function GenrePill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        shrink-0 px-3.5 py-1.5 rounded-full text-[13px] font-medium tracking-wide
        transition-all duration-200
        ${active
          ? 'bg-ink text-cream dark:bg-cream dark:text-ink'
          : 'bg-parchment/70 dark:bg-white/8 text-muted hover:text-ink dark:hover:text-cream'
        }
      `}
    >
      {label}
    </button>
  );
}
