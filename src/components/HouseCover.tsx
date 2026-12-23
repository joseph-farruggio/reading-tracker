'use client';

import { useState } from 'react';
import { SocialBook } from '@/lib/social/types';

type CoverSize = 'nightstand' | 'recent' | 'shelf';

const SIZE_CLASS: Record<CoverSize, string> = {
  nightstand: 'w-[68px] h-[102px]',
  recent: 'w-full aspect-[2/3]',
  shelf: 'w-full aspect-[2/3]',
};

export function HouseCover({
  book,
  size,
  live = false,
  onSelect,
}: {
  book: SocialBook;
  size: CoverSize;
  live?: boolean;
  onSelect: (book: SocialBook) => void;
}) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(book.coverUrl) && !failed;

  return (
    <button
      type="button"
      onClick={() => onSelect(book)}
      className="group relative block text-left w-full"
      aria-label={`${book.title} by ${book.author}`}
    >
      <div
        className={`
          relative overflow-hidden rounded-xl
          ${SIZE_CLASS[size]}
          ${live ? 'animate-ember shadow-glow-ember' : 'shadow-book'}
        `}
      >
        {showImage ? (
          <img
            src={book.coverUrl}
            alt=""
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={() => setFailed(true)}
            onLoad={(event) => {
              const image = event.currentTarget;
              if (image.naturalWidth < 8 || image.naturalHeight < 8) {
                setFailed(true);
              }
            }}
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-parchment to-parchment/60 dark:from-white/10 dark:to-white/5 flex items-center justify-center px-2">
            <span className="font-display text-sm text-muted/50 text-center leading-tight line-clamp-4">
              {book.title}
            </span>
          </div>
        )}
        <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10" />
        {live && (
          <div className="absolute inset-0 rounded-xl ring-2 ring-ember/50 pointer-events-none" />
        )}
      </div>
    </button>
  );
}
