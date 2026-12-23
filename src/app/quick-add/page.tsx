'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { BookStatus } from '@/lib/types';
import { saveBook } from '@/lib/store';
import { useAuth } from '@/lib/auth';
import { searchBooks, BookInfo } from '@/lib/bookLookup';

interface AddedBook {
  id: string;
  title: string;
  author: string;
  coverUrl?: string;
}

export default function QuickAdd() {
  const { ready } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<BookInfo[]>([]);
  const [searching, setSearching] = useState(false);
  const [addedBooks, setAddedBooks] = useState<AddedBook[]>([]);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<BookStatus>('want-to-read');

  // Keep input focused
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Debounced search
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }
    
    const timer = setTimeout(async () => {
      setSearching(true);
      const results = await searchBooks(searchQuery);
      setSearchResults(results);
      setSearching(false);
    }, 300);
    
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleQuickAdd = async (book: BookInfo) => {
    if (!ready) return;
    const today = new Date().toISOString().split('T')[0];
    const savedBook = await saveBook({
      title: book.title,
      author: book.author,
      coverUrl: book.coverUrl,
      status: defaultStatus,
      pageCount: book.pageCount,
      currentPage: defaultStatus === 'reading' ? 0 : undefined,
      startDate: defaultStatus === 'reading' ? today : undefined,
    });

    // Add to recently added list
    setAddedBooks(prev => [{
      id: savedBook.id,
      title: book.title,
      author: book.author,
      coverUrl: book.coverUrl,
    }, ...prev].slice(0, 10));

    // Show confirmation
    setJustAdded(book.title);
    setTimeout(() => setJustAdded(null), 1500);

    // Clear and refocus
    setSearchQuery('');
    setSearchResults([]);
    inputRef.current?.focus();
  };

  return (
    <div className="px-6 pt-14 pb-8 min-h-screen flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 animate-fade-up">
        <div>
          <h1 className="font-display text-2xl text-ink dark:text-cream">
            Quick Add
          </h1>
          <p className="text-sm text-muted mt-0.5">
            {addedBooks.length === 0 
              ? 'Type to search, tap to add'
              : `${addedBooks.length} book${addedBooks.length === 1 ? '' : 's'} added`
            }
          </p>
        </div>
        <Link
          href="/add"
          className="p-2.5 -mr-2.5 rounded-full text-muted hover:text-ink dark:hover:text-cream hover:bg-parchment/60 dark:hover:bg-white/5 transition-all duration-200"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </Link>
      </div>

      {/* Status toggle */}
      <div className="flex gap-2 mb-4 animate-fade-up" style={{ animationDelay: '0.05s' }}>
        {(['want-to-read', 'reading'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setDefaultStatus(s)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${defaultStatus === s ? 'bg-ink dark:bg-cream text-cream dark:text-ink shadow-sm' : 'bg-parchment/60 dark:bg-white/5 text-muted'}`}
          >
            {s === 'want-to-read' ? 'Want to Read' : 'Reading'}
          </button>
        ))}
      </div>

      {/* Search input */}
      <div className="relative mb-4 animate-fade-up" style={{ animationDelay: '0.1s' }}>
        <svg 
          className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" 
          fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
        </svg>
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search books..."
          autoFocus
          className="w-full pl-12 pr-4 py-4 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl text-ink dark:text-cream text-[15px] placeholder:text-muted/60 focus:outline-none focus:border-sage/40 focus:ring-4 focus:ring-sage/5 transition-all duration-200"
        />
        {searching && (
          <svg className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 animate-spin text-muted" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        )}
      </div>

      {/* Toast notification */}
      {justAdded && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 bg-sage text-cream rounded-full text-sm font-medium shadow-elevated animate-fade-up flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
          Added!
        </div>
      )}

      {/* Search results */}
      <div className="flex-1 space-y-2 overflow-y-auto">
        {searchResults.map((book, index) => (
          <button
            key={`${book.title}-${index}`}
            onClick={() => handleQuickAdd(book)}
            className="w-full flex gap-3 p-3 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl text-left hover:border-sage/30 active:scale-[0.99] transition-all duration-200"
          >
            {book.coverUrl ? (
              <img
                src={book.coverUrl}
                alt=""
                className="w-10 h-14 object-cover rounded-lg shadow-sm shrink-0"
              />
            ) : (
              <div className="w-10 h-14 bg-parchment dark:bg-white/10 rounded-lg flex items-center justify-center shrink-0">
                <span className="font-display text-sm text-muted/30">?</span>
              </div>
            )}
            <div className="flex-1 min-w-0 py-0.5">
              <h3 className="font-medium text-sm text-ink dark:text-cream truncate">
                {book.title}
              </h3>
              <p className="text-xs text-muted truncate">
                {book.author}
              </p>
            </div>
            <div className="shrink-0 self-center">
              <div className="w-8 h-8 rounded-full bg-sage/10 flex items-center justify-center">
                <svg className="w-4 h-4 text-sage" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
              </div>
            </div>
          </button>
        ))}
        
        {searchQuery.length >= 2 && !searching && searchResults.length === 0 && (
          <p className="text-center text-muted py-8 font-display italic">
            No books found
          </p>
        )}

        {searchQuery.length < 2 && searchResults.length === 0 && addedBooks.length === 0 && (
          <div className="text-center py-12 text-muted">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
            </svg>
            <p className="text-sm">Start typing to search</p>
          </div>
        )}
      </div>

      {/* Recently added */}
      {addedBooks.length > 0 && searchQuery.length < 2 && (
        <div className="mt-6 pt-6 border-t border-[var(--border)]">
          <h3 className="text-xs font-medium tracking-widest uppercase text-muted mb-3">
            Just added
          </h3>
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
            {addedBooks.slice(0, 5).map((book) => (
              <Link
                key={book.id}
                href={`/book/${book.id}`}
                className="shrink-0 w-14 group"
              >
                {book.coverUrl ? (
                  <img
                    src={book.coverUrl}
                    alt=""
                    className="w-14 h-20 object-cover rounded-lg shadow-book group-active:scale-95 transition-transform"
                  />
                ) : (
                  <div className="w-14 h-20 bg-parchment dark:bg-white/10 rounded-lg shadow-book flex items-center justify-center group-active:scale-95 transition-transform">
                    <span className="font-display text-lg text-muted/30">?</span>
                  </div>
                )}
                <p className="text-[10px] text-muted truncate mt-1.5 text-center">
                  {book.title.split(':')[0]}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Done button */}
      {addedBooks.length > 0 && (
        <Link
          href="/library"
          className="mt-6 w-full py-4 rounded-2xl font-medium text-[15px] text-center bg-ink dark:bg-cream text-cream dark:text-ink shadow-elevated active:scale-[0.98] transition-all duration-200"
        >
          Done ({addedBooks.length} added)
        </Link>
      )}
    </div>
  );
}
