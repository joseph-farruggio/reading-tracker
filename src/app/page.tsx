'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Book } from '@/lib/types';
import { getReadingStats, hasReadToday, markReadToday, getCurrentlyReading, saveBook } from '@/lib/store';

export default function Home() {
  const [streak, setStreak] = useState(0);
  const [readToday, setReadToday] = useState(false);
  const [currentBooks, setCurrentBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    const stats = getReadingStats();
    setStreak(stats.currentStreak);
    setReadToday(hasReadToday());
    setCurrentBooks(getCurrentlyReading());
    setLoading(false);
  }, []);

  const handleLogReading = () => {
    if (readToday || animating) return;
    setAnimating(true);
    markReadToday();
    setTimeout(() => {
      setReadToday(true);
      setStreak(s => s + 1);
      setAnimating(false);
    }, 300);
  };

  const handleMarkFinished = (book: Book) => {
    const today = new Date().toISOString().split('T')[0];
    saveBook({
      ...book,
      status: 'read',
      currentPage: book.pageCount,
      finishDate: today,
    });
    setCurrentBooks(currentBooks.filter(b => b.id !== book.id));
  };

  if (loading) {
    return (
      <div className="px-6 pt-12">
        <div className="animate-pulse space-y-8">
          <div className="h-32 bg-stone-100 dark:bg-stone-900 rounded-2xl" />
          <div className="h-24 bg-stone-100 dark:bg-stone-900 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 pt-12 space-y-10">
      {/* Streak Section */}
      <section className="text-center space-y-6">
        <div>
          <div className="text-7xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
            {streak}
          </div>
          <div className="text-sm font-medium text-stone-500 dark:text-stone-400 mt-1">
            day {streak === 1 ? '' : 's'} streak
          </div>
        </div>

        <button
          onClick={handleLogReading}
          disabled={readToday}
          className={`w-full py-4 rounded-2xl font-semibold text-base transition-all duration-200 ${
            readToday
              ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400'
              : 'bg-stone-900 dark:bg-stone-50 text-white dark:text-stone-900 active:scale-[0.98] hover:bg-stone-800 dark:hover:bg-stone-200'
          } ${animating ? 'scale-95 opacity-80' : ''}`}
        >
          {readToday ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
              Done for today
            </span>
          ) : (
            'I read today'
          )}
        </button>
      </section>

      {/* Currently Reading */}
      {currentBooks.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500">
            Reading now
          </h2>
          <div className="space-y-3">
            {currentBooks.map((book) => {
              const progress = book.pageCount && book.currentPage
                ? Math.round((book.currentPage / book.pageCount) * 100)
                : 0;

              return (
                <div
                  key={book.id}
                  className="bg-white dark:bg-stone-900 rounded-2xl p-4 border border-stone-200/60 dark:border-stone-800"
                >
                  <div className="flex gap-3">
                    <Link href={`/book/${book.id}`} className="shrink-0">
                      {book.coverUrl ? (
                        <img
                          src={book.coverUrl}
                          alt=""
                          className="w-12 h-18 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-12 h-18 bg-stone-100 dark:bg-stone-800 rounded-lg" />
                      )}
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/book/${book.id}`}>
                        <h3 className="font-semibold text-stone-900 dark:text-stone-100 truncate">
                          {book.title}
                        </h3>
                      </Link>
                      <p className="text-sm text-stone-500 dark:text-stone-400 truncate">
                        {book.author}
                      </p>
                      
                      {book.pageCount && (
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex-1 h-1 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 rounded-full transition-all"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-stone-400 w-8 text-right">
                            {progress}%
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <button
                    onClick={() => handleMarkFinished(book)}
                    className="mt-3 w-full py-2.5 text-sm font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl active:scale-[0.98] transition-all"
                  >
                    Mark finished
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Empty State */}
      {currentBooks.length === 0 && (
        <section className="text-center py-8">
          <p className="text-stone-400 dark:text-stone-500 mb-4">
            No books in progress
          </p>
          <Link
            href="/add"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl active:scale-[0.98] transition-all"
          >
            Add a book
          </Link>
        </section>
      )}
    </div>
  );
}
