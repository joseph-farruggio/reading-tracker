'use client';

import Link from 'next/link';
import { groupByFinishMonth, UNDATED_KEY } from '@/lib/finish-date';
import { Book } from '@/lib/types';
import { HouseCover } from '@/components/HouseCover';
import { SocialBook } from '@/lib/social/types';

function MonthHeader({ label, undated }: { label: string; undated: boolean }) {
  return (
    <h3
      className={`text-sm tracking-wide ${
        undated
          ? 'font-display italic text-muted'
          : 'font-display text-muted-dark dark:text-muted'
      }`}
    >
      {label}
    </h3>
  );
}

export function OwnBookshelfByMonth({ books }: { books: Book[] }) {
  const groups = groupByFinishMonth(books);

  return (
    <div className="space-y-8 pb-4">
      {groups.map((group) => (
        <section key={group.key} className="space-y-3">
          <MonthHeader label={group.label} undated={group.key === UNDATED_KEY} />
          <div className="grid grid-cols-3 gap-4">
            {group.books.map((book) => (
              <LibraryCoverLink key={book.id} book={book} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function PeopleBookshelfByMonth({
  books,
  onSelect,
}: {
  books: SocialBook[];
  onSelect: (book: SocialBook) => void;
}) {
  const groups = groupByFinishMonth(books);

  return (
    <div className="space-y-8">
      {groups.map((group) => (
        <section key={group.key} className="space-y-3">
          <MonthHeader label={group.label} undated={group.key === UNDATED_KEY} />
          <div className="grid grid-cols-3 gap-3">
            {group.books.map((book) => (
              <HouseCover
                key={book.id}
                book={book}
                size="shelf"
                onSelect={onSelect}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function LibraryCoverLink({ book }: { book: Book }) {
  return (
    <Link href={`/book/${book.id}`} className="group">
      <div className="relative aspect-[2/3] rounded-xl overflow-hidden">
        {book.coverUrl ? (
          <img
            src={book.coverUrl}
            alt=""
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-parchment to-parchment/60 dark:from-white/10 dark:to-white/5 flex items-center justify-center">
            <span className="font-display text-3xl text-muted/30">?</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10" />
        <div className="absolute -inset-1 rounded-xl shadow-book -z-10 opacity-60" />
      </div>
      <div className="mt-3 px-0.5">
        <h3 className="text-sm font-medium text-ink dark:text-cream truncate leading-snug">
          {book.title}
        </h3>
        <p className="text-xs text-muted truncate mt-0.5">{book.author}</p>
      </div>
    </Link>
  );
}
