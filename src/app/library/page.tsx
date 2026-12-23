'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { OwnBookshelfByMonth } from '@/components/BookshelfByMonth';
import { Book, BookStatus } from '@/lib/types';
import { getBooks } from '@/lib/store';
import { useAuth } from '@/lib/auth';

const TABS: { id: BookStatus | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'reading', label: 'Reading' },
  { id: 'want-to-read', label: 'Wishlist' },
  { id: 'read', label: 'Finished' },
];

export default function Library() {
  const [books, setBooks] = useState<Book[]>([]);
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<BookStatus | 'all'>('all');
  const { ready } = useAuth();

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    (async () => {
    try {
      const next = await getBooks();
      if (!cancelled) setBooks(next);
    } catch (e) {
      console.error('Failed to load books:', e);
    } finally {
      if (!cancelled) setMounted(true);
    }
    })();
    return () => {
      cancelled = true;
    };
  }, [ready]);

  const filteredBooks = activeTab === 'all'
    ? books
    : books.filter(b => b.status === activeTab);

  return (
    <div className="px-6 pt-14 space-y-6">
      <div className="flex items-baseline justify-between gap-4 animate-fade-up">
        <h1 className="font-display text-3xl text-ink dark:text-cream">
          Library
        </h1>
        <Link href="/account" className="text-sm font-medium text-sage shrink-0">
          Import
        </Link>
      </div>

      {/* Tabs */}
      <div className="relative animate-fade-up stagger-1">
        <div className="flex gap-1 p-1.5 bg-parchment/60 dark:bg-white/5 rounded-xl">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                relative flex-1 py-2.5 text-sm font-medium rounded-lg
                transition-all duration-300 ease-out
                ${activeTab === tab.id
                  ? 'text-ink dark:text-cream'
                  : 'text-muted hover:text-ink/70 dark:hover:text-cream/70'
                }
              `}
            >
              {activeTab === tab.id && (
                <span 
                  className="absolute inset-0 bg-[var(--bg-elevated)] rounded-lg shadow-sm"
                  style={{ transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}
                />
              )}
              <span className="relative">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Books Grid */}
      {filteredBooks.length === 0 ? (
        <div className="text-center py-16 animate-fade-up stagger-2">
          <p className="text-muted font-display text-lg italic mb-5">
            {activeTab === 'all' 
              ? 'Your library awaits' 
              : `No ${TABS.find(t => t.id === activeTab)?.label.toLowerCase()} books yet`
            }
          </p>
          <Link
            href="/add"
            className="
              inline-flex items-center gap-2 px-6 py-3
              text-sm font-medium text-sage
              bg-sage/8 hover:bg-sage/12
              rounded-xl
              active:scale-[0.98]
              transition-all duration-200
            "
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add a book
          </Link>
        </div>
      ) : activeTab === 'read' ? (
        <div className="animate-fade-up stagger-2">
          <OwnBookshelfByMonth books={filteredBooks} />
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4 animate-fade-up stagger-2">
          {filteredBooks.map((book, index) => (
            <Link
              key={book.id}
              href={`/book/${book.id}`}
              className="group animate-fade-up"
              style={{ animationDelay: `${0.2 + index * 0.05}s` }}
            >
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
                
                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                {/* Inner shadow/ring */}
                <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10" />
                
                {/* Progress bar for reading */}
                {book.status === 'reading' && book.pageCount && book.currentPage && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/20">
                    <div
                      className="h-full bg-gradient-to-r from-sage to-sage-light"
                      style={{ width: `${(book.currentPage / book.pageCount) * 100}%` }}
                    />
                  </div>
                )}
                
                {/* Shadow */}
                <div className="absolute -inset-1 rounded-xl shadow-book -z-10 opacity-60" />
              </div>
              
              <div className="mt-3 px-0.5">
                <h3 className="text-sm font-medium text-ink dark:text-cream truncate leading-snug">
                  {book.title}
                </h3>
                <p className="text-xs text-muted truncate mt-0.5">
                  {book.author}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
