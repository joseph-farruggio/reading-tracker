'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Book } from '@/lib/types';
import { getCurrentlyReading, saveBook, markReadToday } from '@/lib/store';

export function CurrentlyReading() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setBooks(getCurrentlyReading());
    setLoading(false);
  }, []);

  const updateProgress = (book: Book, newPage: number) => {
    const updated = saveBook({ ...book, currentPage: newPage });
    setBooks(books.map(b => b.id === book.id ? updated : b));
    
    const pagesRead = newPage - (book.currentPage || 0);
    if (pagesRead > 0) {
      markReadToday(book.id, pagesRead);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">
          Currently Reading
        </h2>
        <div className="animate-pulse space-y-4">
          {[1, 2].map(i => (
            <div key={i} className="h-24 bg-stone-200 dark:bg-stone-700 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">
          Currently Reading
        </h2>
        <div className="bg-stone-50 dark:bg-stone-800/50 rounded-xl p-6 text-center border border-dashed border-stone-300 dark:border-stone-700">
          <span className="text-4xl mb-3 block">📚</span>
          <p className="text-stone-600 dark:text-stone-400 mb-4">
            No books in progress
          </p>
          <Link
            href="/add"
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add a Book
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">
        Currently Reading
      </h2>
      <div className="space-y-4">
        {books.map((book) => {
          const progress = book.pageCount && book.currentPage
            ? Math.round((book.currentPage / book.pageCount) * 100)
            : 0;

          return (
            <div
              key={book.id}
              className="bg-white dark:bg-stone-800 rounded-xl p-4 border border-stone-200 dark:border-stone-700 shadow-sm"
            >
              <div className="flex gap-4">
                <Link href={`/book/${book.id}`} className="shrink-0">
                  {book.coverUrl ? (
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      className="w-16 h-24 object-cover rounded-lg shadow-sm"
                    />
                  ) : (
                    <div className="w-16 h-24 bg-stone-100 dark:bg-stone-700 rounded-lg flex items-center justify-center">
                      <span className="text-2xl">📖</span>
                    </div>
                  )}
                </Link>

                <div className="flex-1 min-w-0">
                  <Link href={`/book/${book.id}`}>
                    <h3 className="font-medium text-stone-900 dark:text-stone-100 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors truncate">
                      {book.title}
                    </h3>
                  </Link>
                  <p className="text-sm text-stone-500 dark:text-stone-400 truncate">
                    {book.author}
                  </p>

                  {book.pageCount && (
                    <div className="mt-3 space-y-2">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 bg-stone-200 dark:bg-stone-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-stone-600 dark:text-stone-400 w-12 text-right">
                          {progress}%
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          max={book.pageCount}
                          value={book.currentPage || 0}
                          onChange={(e) => updateProgress(book, parseInt(e.target.value) || 0)}
                          className="w-20 px-2 py-1 text-sm rounded border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100"
                        />
                        <span className="text-sm text-stone-500 dark:text-stone-400">
                          / {book.pageCount} pages
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
