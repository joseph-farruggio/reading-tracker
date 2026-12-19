'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Book, BookStatus, STATUS_LABELS } from '@/lib/types';
import { getBooks } from '@/lib/store';

const TABS: (BookStatus | 'all')[] = ['all', 'reading', 'want-to-read', 'read'];

export default function Library() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<BookStatus | 'all'>('all');

  useEffect(() => {
    setBooks(getBooks());
    setLoading(false);
  }, []);

  const filteredBooks = activeTab === 'all'
    ? books
    : books.filter(b => b.status === activeTab);

  const getTabLabel = (tab: BookStatus | 'all') => {
    if (tab === 'all') return 'All';
    if (tab === 'want-to-read') return 'Want';
    return STATUS_LABELS[tab];
  };

  if (loading) {
    return (
      <div className="px-6 pt-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-stone-100 dark:bg-stone-900 rounded-lg w-24" />
          <div className="h-10 bg-stone-100 dark:bg-stone-900 rounded-xl" />
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="aspect-[2/3] bg-stone-100 dark:bg-stone-900 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 pt-12 space-y-6">
      <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-50">
        Library
      </h1>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-stone-100 dark:bg-stone-900 rounded-xl">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
              activeTab === tab
                ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-sm'
                : 'text-stone-500 dark:text-stone-400'
            }`}
          >
            {getTabLabel(tab)}
          </button>
        ))}
      </div>

      {/* Books Grid */}
      {filteredBooks.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-stone-400 dark:text-stone-500 mb-4">
            {activeTab === 'all' ? 'No books yet' : `No ${getTabLabel(activeTab).toLowerCase()} books`}
          </p>
          <Link
            href="/add"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl active:scale-[0.98] transition-all"
          >
            Add a book
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {filteredBooks.map((book) => (
            <Link
              key={book.id}
              href={`/book/${book.id}`}
              className="group"
            >
              <div className="aspect-[2/3] rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-900 relative">
                {book.coverUrl ? (
                  <img
                    src={book.coverUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-2xl text-stone-300 dark:text-stone-700">📖</span>
                  </div>
                )}
                
                {book.status === 'reading' && book.pageCount && book.currentPage && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/20">
                    <div
                      className="h-full bg-emerald-500"
                      style={{ width: `${(book.currentPage / book.pageCount) * 100}%` }}
                    />
                  </div>
                )}
              </div>
              <div className="mt-2 px-0.5">
                <h3 className="text-sm font-medium text-stone-900 dark:text-stone-100 truncate">
                  {book.title}
                </h3>
                <p className="text-xs text-stone-400 truncate">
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
