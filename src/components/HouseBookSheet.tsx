'use client';

import { useEffect } from 'react';
import { formatSharedDateRange } from '@/lib/social/rooms';
import { SocialBook } from '@/lib/social/types';

export function HouseBookSheet({
  book,
  onClose,
}: {
  book: SocialBook;
  onClose: () => void;
}) {
  const dates = formatSharedDateRange(book);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-ink/40 dark:bg-black/60 backdrop-blur-sm animate-fade-in" />

      <div
        className="relative w-full max-w-[420px] bg-cream dark:bg-ink-light rounded-t-3xl px-6 pt-5 pb-16 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-1 bg-muted/30 rounded-full mx-auto mb-6" />

        <div className="flex gap-4">
          <div className="shrink-0 relative">
            {book.coverUrl ? (
              <img
                src={book.coverUrl}
                alt=""
                className="w-20 h-28 object-cover rounded-xl shadow-book"
              />
            ) : (
              <div className="w-20 h-28 bg-parchment dark:bg-white/10 rounded-xl shadow-book flex items-center justify-center">
                <span className="font-display text-2xl text-muted/30">?</span>
              </div>
            )}
            <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10" />
          </div>

          <div className="min-w-0 py-0.5">
            <h2 className="font-display text-xl leading-snug text-ink dark:text-cream">
              {book.title}
            </h2>
            <p className="text-sm text-muted mt-1">{book.author}</p>
            {dates && (
              <p className="text-xs text-muted/80 mt-3 tracking-wide">{dates}</p>
            )}
            {book.status === 'read' && book.reaction && (
              <p className="mt-3 font-display text-base italic text-ink dark:text-cream">
                {book.reaction}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
