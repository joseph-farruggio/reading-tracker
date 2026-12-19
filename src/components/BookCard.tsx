'use client';

import Link from 'next/link';
import { Book, STATUS_LABELS, STATUS_COLORS } from '@/lib/types';

interface BookCardProps {
  book: Book;
  showStatus?: boolean;
}

export function BookCard({ book, showStatus = true }: BookCardProps) {
  const progress = book.pageCount && book.currentPage
    ? Math.round((book.currentPage / book.pageCount) * 100)
    : null;

  return (
    <Link
      href={`/book/${book.id}`}
      className="group block bg-white dark:bg-stone-800 rounded-xl shadow-sm hover:shadow-md transition-all overflow-hidden border border-stone-200 dark:border-stone-700"
    >
      <div className="aspect-[2/3] relative bg-stone-100 dark:bg-stone-700">
        {book.coverUrl ? (
          <img
            src={book.coverUrl}
            alt={`Cover of ${book.title}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center p-4">
            <div className="text-center">
              <span className="text-4xl mb-2 block">📖</span>
              <span className="text-xs text-stone-500 dark:text-stone-400 line-clamp-2">
                {book.title}
              </span>
            </div>
          </div>
        )}
        
        {progress !== null && book.status === 'reading' && (
          <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-2 py-1">
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-stone-600 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-xs text-white font-medium">{progress}%</span>
            </div>
          </div>
        )}
      </div>
      
      <div className="p-3">
        <h3 className="font-medium text-stone-900 dark:text-stone-100 line-clamp-1 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
          {book.title}
        </h3>
        <p className="text-sm text-stone-500 dark:text-stone-400 line-clamp-1">
          {book.author}
        </p>
        
        {showStatus && (
          <div className="mt-2">
            <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${STATUS_COLORS[book.status]}`}>
              {STATUS_LABELS[book.status]}
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}

export function BookCardSkeleton() {
  return (
    <div className="bg-white dark:bg-stone-800 rounded-xl shadow-sm overflow-hidden border border-stone-200 dark:border-stone-700 animate-pulse">
      <div className="aspect-[2/3] bg-stone-200 dark:bg-stone-700" />
      <div className="p-3 space-y-2">
        <div className="h-4 bg-stone-200 dark:bg-stone-700 rounded w-3/4" />
        <div className="h-3 bg-stone-200 dark:bg-stone-700 rounded w-1/2" />
      </div>
    </div>
  );
}
