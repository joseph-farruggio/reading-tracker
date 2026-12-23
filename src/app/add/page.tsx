'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { BookStatus } from '@/lib/types';
import { saveBook } from '@/lib/store';
import { useAuth } from '@/lib/auth';
import { lookupByISBN, searchBooks, BookInfo } from '@/lib/bookLookup';
import { BarcodeScanner } from '@/components/BarcodeScanner';

type Mode = 'scan' | 'search' | 'confirm';

export default function AddBook() {
  const router = useRouter();
  const { ready } = useAuth();
  const searchInputRef = useRef<HTMLInputElement>(null);
  
  const [mode, setMode] = useState<Mode>('scan');
  const [scanning, setScanning] = useState(true);
  const [looking, setLooking] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<BookInfo[]>([]);
  const [searching, setSearching] = useState(false);
  
  // Confirmed book state
  const [bookInfo, setBookInfo] = useState<BookInfo | null>(null);
  const [status, setStatus] = useState<BookStatus>('want-to-read');
  const [saving, setSaving] = useState(false);
  const [chapterCount, setChapterCount] = useState<string>('');

  // Reset all state when component mounts (handles back-to-back adds)
  useEffect(() => {
    setMode('scan');
    setScanning(true);
    setLooking(false);
    setLookupError(null);
    setSearchQuery('');
    setSearchResults([]);
    setSearching(false);
    setBookInfo(null);
    setStatus('want-to-read');
    setSaving(false);
    setChapterCount('');
  }, []);

  // Debounced search
  useEffect(() => {
    if (mode !== 'search' || searchQuery.length < 2) {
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
  }, [searchQuery, mode]);

  const handleBarcodeScan = useCallback(async (code: string) => {
    setScanning(false);
    setLooking(true);
    setLookupError(null);
    
    try {
      const result = await lookupByISBN(code);
      if (result) {
        setBookInfo(result);
        setMode('confirm');
      } else {
        setLookupError('Book not found. Try searching by title.');
        setScanning(true);
      }
    } catch {
      setLookupError('Lookup failed. Try searching by title.');
      setScanning(true);
    } finally {
      setLooking(false);
    }
  }, []);

  const handleSelectSearchResult = (book: BookInfo) => {
    setBookInfo(book);
    setChapterCount('');
    setMode('confirm');
  };

  const handleSave = async () => {
    if (!bookInfo || saving || !ready) return;
    
    setSaving(true);
    
    try {
      const today = new Date().toISOString().split('T')[0];
      const chapters = chapterCount ? parseInt(chapterCount) : undefined;
      const savedBook = await saveBook({
        title: bookInfo.title,
        author: bookInfo.author,
        coverUrl: bookInfo.coverUrl,
        status,
        pageCount: bookInfo.pageCount,
        currentPage: status === 'reading' ? 0 : undefined,
        chapterCount: chapters,
        currentChapter: status === 'reading' && chapters ? 0 : undefined,
        trackingMode: chapters && !bookInfo.pageCount ? 'chapters' : undefined,
        startDate: status === 'reading' ? today : undefined,
      });

      // Navigate to the new book's detail page
      router.push(`/book/${savedBook.id}`);
    } catch (e) {
      console.error('Failed to save book:', e);
      alert('Failed to save book. Please try again.');
      setSaving(false);
    }
  };

  const switchToSearch = () => {
    setMode('search');
    setScanning(false);
    setTimeout(() => searchInputRef.current?.focus(), 100);
  };

  const switchToScan = () => {
    setMode('scan');
    setScanning(true);
    setSearchQuery('');
    setSearchResults([]);
  };

  // Scan Mode
  if (mode === 'scan') {
    return (
      <div className="px-6 pt-14 space-y-6">
        <div className="flex items-center justify-between animate-fade-up">
          <h1 className="font-display text-3xl text-ink dark:text-cream">
            Add book
          </h1>
          <Link
            href="/library"
            className="p-2.5 -mr-2.5 rounded-full text-muted hover:text-ink dark:hover:text-cream hover:bg-parchment/60 dark:hover:bg-white/5 transition-all duration-200"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </Link>
        </div>

        <div className="animate-fade-up stagger-1">
          <BarcodeScanner 
            onScan={handleBarcodeScan}
            scanning={scanning && !looking}
          />
        </div>

        {looking && (
          <div className="text-center py-4 animate-fade-up">
            <div className="inline-flex items-center gap-3 px-5 py-3 bg-sage/10 rounded-xl">
              <svg className="w-5 h-5 animate-spin text-sage" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span className="text-sage font-medium">Looking up book...</span>
            </div>
          </div>
        )}

        {lookupError && (
          <p className="text-center text-sm text-ember animate-fade-up">
            {lookupError}
          </p>
        )}

        <div className="text-center space-y-4 animate-fade-up stagger-2">
          <p className="text-sm text-muted">
            Point camera at ISBN barcode
          </p>
          
          <button
            onClick={switchToSearch}
            className="text-sage font-medium text-sm hover:underline"
          >
            Can't scan? Search by title
          </button>
          
          <Link
            href="/quick-add"
            className="block text-muted/70 text-sm hover:text-muted"
          >
            Adding lots of books? Try Quick Add →
          </Link>
        </div>
      </div>
    );
  }

  // Search Mode
  if (mode === 'search') {
    return (
      <div className="px-6 pt-14 space-y-6">
        <div className="flex items-center justify-between animate-fade-up">
          <button
            onClick={switchToScan}
            className="p-2.5 -ml-2.5 rounded-full text-muted hover:text-ink dark:hover:text-cream hover:bg-parchment/60 dark:hover:bg-white/5 transition-all duration-200"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
            </svg>
          </button>
          <h1 className="font-display text-xl text-ink dark:text-cream">
            Search
          </h1>
          <Link
            href="/library"
            className="p-2.5 -mr-2.5 rounded-full text-muted hover:text-ink dark:hover:text-cream hover:bg-parchment/60 dark:hover:bg-white/5 transition-all duration-200"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </Link>
        </div>

        <div className="relative animate-fade-up stagger-1">
          <svg 
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" 
            fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
          </svg>
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title or author"
            autoFocus
            className="
              w-full pl-12 pr-4 py-4 
              bg-[var(--bg-elevated)] 
              border border-[var(--border)]
              rounded-xl
              text-ink dark:text-cream text-[15px]
              placeholder:text-muted/60
              focus:outline-none focus:border-sage/40 focus:ring-4 focus:ring-sage/5
              transition-all duration-200
            "
          />
          {searching && (
            <svg className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 animate-spin text-muted" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          )}
        </div>

        <div className="space-y-2 animate-fade-up stagger-2">
          {searchResults.map((book, index) => (
            <button
              key={`${book.title}-${index}`}
              onClick={() => handleSelectSearchResult(book)}
              className="
                w-full flex gap-4 p-4 
                bg-[var(--bg-elevated)] 
                border border-[var(--border)]
                rounded-xl
                text-left
                hover:border-sage/30
                active:scale-[0.99]
                transition-all duration-200
              "
            >
              {book.coverUrl ? (
                <img
                  src={book.coverUrl}
                  alt=""
                  className="w-12 h-18 object-cover rounded-lg shadow-sm"
                />
              ) : (
                <div className="w-12 h-18 bg-parchment dark:bg-white/10 rounded-lg flex items-center justify-center">
                  <span className="font-display text-lg text-muted/30">?</span>
                </div>
              )}
              <div className="flex-1 min-w-0 py-1">
                <h3 className="font-medium text-ink dark:text-cream truncate">
                  {book.title}
                </h3>
                <p className="text-sm text-muted truncate">
                  {book.author}
                </p>
                {book.pageCount && (
                  <p className="text-xs text-muted/60 mt-1">
                    {book.pageCount} pages
                  </p>
                )}
              </div>
            </button>
          ))}
          
          {searchQuery.length >= 2 && !searching && searchResults.length === 0 && (
            <p className="text-center text-muted py-8 font-display italic">
              No books found
            </p>
          )}
        </div>
      </div>
    );
  }

  // Confirm Mode
  return (
    <div className="px-6 pt-14 space-y-8">
      <div className="flex items-center justify-between animate-fade-up">
        <button
          onClick={() => {
            setMode('scan');
            setScanning(true);
            setBookInfo(null);
          }}
          className="p-2.5 -ml-2.5 rounded-full text-muted hover:text-ink dark:hover:text-cream hover:bg-parchment/60 dark:hover:bg-white/5 transition-all duration-200"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
        </button>
        <h1 className="font-display text-xl text-ink dark:text-cream">
          Add to library
        </h1>
        <div className="w-10" />
      </div>

      {/* Book Preview */}
      <div className="text-center space-y-4 animate-fade-up stagger-1">
        <div className="relative inline-block">
          {bookInfo?.coverUrl ? (
            <img
              src={bookInfo.coverUrl}
              alt=""
              className="w-32 aspect-[2/3] object-cover rounded-xl shadow-book mx-auto"
            />
          ) : (
            <div className="w-32 aspect-[2/3] bg-gradient-to-br from-parchment to-parchment/60 dark:from-white/10 dark:to-white/5 rounded-xl shadow-book mx-auto flex items-center justify-center">
              <span className="font-display text-4xl text-muted/30">?</span>
            </div>
          )}
          <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10 mx-auto" style={{ width: '128px' }} />
        </div>

        <div>
          <h2 className="font-display text-xl text-ink dark:text-cream">
            {bookInfo?.title}
          </h2>
          <p className="text-muted mt-1">
            {bookInfo?.author}
          </p>
          {(bookInfo?.pageCount || chapterCount) && (
            <p className="text-sm text-muted/60 mt-1">
              {bookInfo?.pageCount && `${bookInfo.pageCount} pages`}
              {bookInfo?.pageCount && chapterCount && ' · '}
              {chapterCount && `${chapterCount} chapters`}
            </p>
          )}
        </div>
      </div>

      {/* Chapter input */}
      <div className="animate-fade-up stagger-1" style={{ animationDelay: '0.15s' }}>
        <div className="flex items-center gap-3">
          <label className="text-xs font-medium tracking-widest uppercase text-muted whitespace-nowrap">
            Chapters
          </label>
          <input
            type="number"
            value={chapterCount}
            onChange={(e) => setChapterCount(e.target.value)}
            placeholder="Optional"
            min="1"
            className="flex-1 px-4 py-2.5 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl text-center text-ink dark:text-cream text-sm placeholder:text-muted/60 focus:outline-none focus:border-sage/40 focus:ring-4 focus:ring-sage/5 transition-all duration-200"
          />
        </div>
        <p className="text-xs text-muted/60 mt-2 text-center">
          Add chapter count to track by chapter
        </p>
      </div>

      {/* Status Selection */}
      <div className="space-y-3 animate-fade-up stagger-2">
        <label className="text-xs font-medium tracking-widest uppercase text-muted">
          Add as
        </label>
        <div className="grid grid-cols-2 gap-3">
          {(['want-to-read', 'reading'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={`
                relative py-4 rounded-xl text-sm font-medium
                transition-all duration-300 ease-out
                ${status === s
                  ? 'bg-ink dark:bg-cream text-cream dark:text-ink shadow-elevated'
                  : 'bg-parchment/60 dark:bg-white/5 text-muted hover:text-ink dark:hover:text-cream'
                }
              `}
            >
              {s === 'want-to-read' ? 'Want to read' : 'Start reading'}
            </button>
          ))}
        </div>
      </div>

      {/* Save Button */}
      <button
        onClick={handleSave}
        disabled={saving}
        className="
          w-full py-5 rounded-2xl
          font-medium text-[15px] tracking-tight
          bg-ink dark:bg-cream text-cream dark:text-ink 
          shadow-elevated hover:shadow-glow-sage
          active:scale-[0.98]
          disabled:opacity-50
          transition-all duration-200
          animate-fade-up
        "
        style={{ animationDelay: '0.3s' }}
      >
        {saving ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Adding...
          </span>
        ) : (
          'Add to library'
        )}
      </button>
    </div>
  );
}
