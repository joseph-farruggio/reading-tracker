'use client';

import { useState, useEffect, use, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { FinishDatePickers } from '@/components/FinishDatePickers';
import {
  currentFinishMonthYear,
  finishFieldsCleared,
  finishFieldsForMonthYear,
  finishFieldsForSkip,
  resolvedFinish,
} from '@/lib/finish-date';
import { Book, BookStatus, TrackingMode } from '@/lib/types';
import { getBook, saveBook, deleteBook, markReadToday } from '@/lib/store';
import { useAuth } from '@/lib/auth';

function BookDetailContent({ id }: { id: string }) {
  const router = useRouter();
  const [book, setBook] = useState<Book | null>(null);
  const [mounted, setMounted] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editPages, setEditPages] = useState('');
  const [editChapters, setEditChapters] = useState('');
  const [progressAnimating, setProgressAnimating] = useState(false);
  const nowFinish = currentFinishMonthYear();
  const [finishMonth, setFinishMonth] = useState(nowFinish.month);
  const [finishYear, setFinishYear] = useState(nowFinish.year);
  const { ready } = useAuth();

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    (async () => {
    try {
      const foundBook = await getBook(id);
      if (cancelled) return;
      if (foundBook) {
        setBook(foundBook);
        setEditTitle(foundBook.title);
        setEditAuthor(foundBook.author);
        setEditPages(foundBook.pageCount?.toString() || '');
        setEditChapters(foundBook.chapterCount?.toString() || '');
        const finish = resolvedFinish(foundBook);
        const fallback = currentFinishMonthYear();
        setFinishMonth(finish?.month ?? fallback.month);
        setFinishYear(finish?.year ?? fallback.year);
      }
    } catch (e) {
      console.error('Failed to load book:', e);
    } finally {
      if (!cancelled) setMounted(true);
    }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, ready]);

  const handleUpdateProgress = async (amount: number, type: 'pages' | 'chapters' = 'pages') => {
    if (!book || progressAnimating) return;
    setProgressAnimating(true);
    
    if (type === 'chapters') {
      const maxChapters = book.chapterCount || 999;
      const newChapter = Math.max(0, Math.min((book.currentChapter || 0) + amount, maxChapters));
      const updated = await saveBook({ ...book, currentChapter: newChapter });
      setBook(updated);
      if (amount > 0) {
        void markReadToday(book.id, undefined, amount);
      }
    } else {
      const newPage = Math.max(0, Math.min((book.currentPage || 0) + amount, book.pageCount || 999));
      const updated = await saveBook({ ...book, currentPage: newPage });
      setBook(updated);
      if (amount > 0) {
        void markReadToday(book.id, amount);
      }
    }
    
    setTimeout(() => setProgressAnimating(false), 300);
  };
  
  const handleToggleTrackingMode = async () => {
    if (!book) return;
    const newMode: TrackingMode = book.trackingMode === 'chapters' ? 'pages' : 'chapters';
    const updated = await saveBook({ ...book, trackingMode: newMode });
    setBook(updated);
  };

  const persistFinished = async (choice: 'dated' | 'skip') => {
    if (!book) return;
    const fields = choice === 'skip'
      ? finishFieldsForSkip()
      : finishFieldsForMonthYear(finishMonth, finishYear);
    const updated = await saveBook({
      ...book,
      status: 'read',
      currentPage: book.pageCount || book.currentPage,
      currentChapter: book.chapterCount || book.currentChapter,
      ...fields,
    });
    setBook(updated);
  };

  const handleMarkFinished = async () => {
    await persistFinished('dated');
  };

  const handleSkipFinishDate = async () => {
    await persistFinished('skip');
  };

  const handleChangeStatus = async (status: BookStatus) => {
    if (!book || status === book.status) return;
    if (status === 'read') {
      await persistFinished('dated');
      return;
    }
    const today = new Date().toISOString().split('T')[0];
    const updated = await saveBook({
      ...book,
      status,
      startDate: status === 'reading' ? book.startDate || today : book.startDate,
      ...finishFieldsCleared(),
      currentPage: status === 'reading' ? book.currentPage || 0 : book.currentPage,
    });
    setBook(updated);
  };

  const handleSaveEdit = async () => {
    if (!book || !editTitle.trim() || !editAuthor.trim()) return;
    const updated = await saveBook({
      ...book,
      title: editTitle.trim(),
      author: editAuthor.trim(),
      pageCount: editPages ? parseInt(editPages) : undefined,
      chapterCount: editChapters ? parseInt(editChapters) : undefined,
    });
    setBook(updated);
    setEditing(false);
  };

  const handleDelete = async () => {
    if (!book) return;
    if (confirm('Remove this book from your library?')) {
      await deleteBook(book.id);
      router.push('/library');
    }
  };

  if (!mounted || !book) {
    return (
      <div className="px-6 pt-14 text-center">
        <p className="text-muted font-display italic">Book not found</p>
        <button
          onClick={() => router.push('/library')}
          className="mt-4 text-sage font-medium"
        >
          Back to library
        </button>
      </div>
    );
  }

  const progress = (() => {
    if (book.trackingMode === 'chapters' && book.chapterCount) {
      return Math.round(((book.currentChapter || 0) / book.chapterCount) * 100);
    }
    if (book.pageCount) {
      return Math.round(((book.currentPage || 0) / book.pageCount) * 100);
    }
    if (book.chapterCount) {
      return Math.round(((book.currentChapter || 0) / book.chapterCount) * 100);
    }
    return 0;
  })();

  return (
    <div className="px-6 pt-14 pb-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-up">
        <button
          onClick={() => router.back()}
          className="
            p-2.5 -ml-2.5 rounded-full
            text-muted hover:text-ink dark:hover:text-cream
            hover:bg-parchment/60 dark:hover:bg-white/5
            transition-all duration-200
          "
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
        </button>
        <button
          onClick={() => setEditing(!editing)}
          className="
            p-2.5 -mr-2.5 rounded-full
            text-muted hover:text-ink dark:hover:text-cream
            hover:bg-parchment/60 dark:hover:bg-white/5
            transition-all duration-200
          "
        >
          {editing ? (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Z" />
            </svg>
          )}
        </button>
      </div>

      {/* Cover & Info */}
      <div className="text-center space-y-5 animate-fade-up stagger-1">
        <div className="relative inline-block">
          {book.coverUrl ? (
            <img
              src={book.coverUrl}
              alt=""
              className="w-36 aspect-[2/3] object-cover rounded-xl shadow-book mx-auto"
            />
          ) : (
            <div className="w-36 aspect-[2/3] bg-gradient-to-br from-parchment to-parchment/60 dark:from-white/10 dark:to-white/5 rounded-xl shadow-book mx-auto flex items-center justify-center">
              <span className="font-display text-4xl text-muted/30">?</span>
            </div>
          )}
          <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10 mx-auto" style={{ width: '144px' }} />
        </div>

        {editing ? (
          <div className="space-y-3 max-w-xs mx-auto">
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="
                w-full px-4 py-3 
                bg-[var(--bg-elevated)] 
                border border-[var(--border)]
                rounded-xl text-center
                text-ink dark:text-cream
                focus:outline-none focus:border-sage/40 focus:ring-4 focus:ring-sage/5
                transition-all duration-200
              "
            />
            <input
              type="text"
              value={editAuthor}
              onChange={(e) => setEditAuthor(e.target.value)}
              className="
                w-full px-4 py-3 
                bg-[var(--bg-elevated)] 
                border border-[var(--border)]
                rounded-xl text-center
                text-ink dark:text-cream
                focus:outline-none focus:border-sage/40 focus:ring-4 focus:ring-sage/5
                transition-all duration-200
              "
            />
            <div className="flex gap-2">
              <input
                type="number"
                value={editPages}
                onChange={(e) => setEditPages(e.target.value)}
                placeholder="Pages"
                className="flex-1 px-4 py-3 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl text-center text-ink dark:text-cream placeholder:text-muted/60 focus:outline-none focus:border-sage/40 focus:ring-4 focus:ring-sage/5 transition-all duration-200"
              />
              <input
                type="number"
                value={editChapters}
                onChange={(e) => setEditChapters(e.target.value)}
                placeholder="Chapters"
                className="flex-1 px-4 py-3 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl text-center text-ink dark:text-cream placeholder:text-muted/60 focus:outline-none focus:border-sage/40 focus:ring-4 focus:ring-sage/5 transition-all duration-200"
              />
            </div>
            <button
              onClick={handleSaveEdit}
              className="w-full py-3.5 bg-ink dark:bg-cream text-cream dark:text-ink font-medium rounded-xl shadow-elevated active:scale-[0.98] transition-all"
            >
              Save
            </button>
          </div>
        ) : (
          <>
            <h1 className="font-display text-2xl text-ink dark:text-cream leading-snug">
              {book.title}
            </h1>
            <p className="text-muted">
              {book.author}
            </p>
          </>
        )}
      </div>

      {/* Status */}
      {!editing && (
        <div className="space-y-3 animate-fade-up stagger-2">
          <label className="text-xs font-medium tracking-widest uppercase text-muted">
            Status
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['want-to-read', 'reading', 'read'] as const).map((s) => (
              <button
                key={s}
                onClick={() => handleChangeStatus(s)}
                className={`
                  py-3 rounded-xl text-sm font-medium
                  transition-all duration-300 ease-out
                  ${book.status === s
                    ? 'bg-ink dark:bg-cream text-cream dark:text-ink shadow-sm'
                    : 'bg-parchment/60 dark:bg-white/5 text-muted hover:text-ink dark:hover:text-cream'
                  }
                `}
              >
                {s === 'want-to-read' ? 'Want' : s === 'reading' ? 'Reading' : 'Finished'}
              </button>
            ))}
          </div>
        </div>
      )}

      {!editing && (book.status === 'reading' || book.status === 'read') && (
        <div className="space-y-3 animate-fade-up stagger-2">
          <FinishDatePickers
            month={finishMonth}
            year={finishYear}
            onMonth={setFinishMonth}
            onYear={setFinishYear}
            undated={book.status === 'read' && !resolvedFinish(book)}
            onSkip={handleSkipFinishDate}
          />
          {book.status === 'reading' ? (
            <button
              onClick={handleMarkFinished}
              className="w-full py-4 rounded-xl text-sm font-medium text-sage bg-sage/8 hover:bg-sage/12 active:scale-[0.98] transition-all duration-200"
            >
              Mark as finished
            </button>
          ) : (
            <button
              type="button"
              onClick={handleMarkFinished}
              className="w-full py-3 rounded-xl text-sm font-medium text-sage bg-sage/8 hover:bg-sage/12 active:scale-[0.98] transition-all duration-200"
            >
              Save date
            </button>
          )}
        </div>
      )}

      {/* Progress */}
      {!editing && book.status === 'reading' && (book.pageCount || book.chapterCount) && (
        <div className="space-y-5 animate-fade-up stagger-3">
          {/* Tracking mode toggle - only show if book has both */}
          {book.pageCount && book.chapterCount && (
            <div className="flex justify-center">
              <button
                onClick={handleToggleTrackingMode}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-parchment/60 dark:bg-white/5 text-sm text-muted hover:text-ink dark:hover:text-cream transition-colors"
              >
                <span className={book.trackingMode !== 'chapters' ? 'text-ink dark:text-cream font-medium' : ''}>Pages</span>
                <span className="text-muted/40">/</span>
                <span className={book.trackingMode === 'chapters' ? 'text-ink dark:text-cream font-medium' : ''}>Chapters</span>
              </button>
            </div>
          )}
          
          {/* Progress display */}
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium tracking-widest uppercase text-muted">
              Progress
            </span>
            <span className="text-sm tabular-nums text-muted">
              {book.trackingMode === 'chapters' && book.chapterCount ? (
                <>
                  <span className="text-ink dark:text-cream font-medium">Ch. {book.currentChapter || 0}</span>
                  {' of '}
                  {book.chapterCount}
                </>
              ) : book.pageCount ? (
                <>
                  <span className="text-ink dark:text-cream font-medium">{book.currentPage || 0}</span>
                  {' / '}
                  {book.pageCount} pages
                </>
              ) : (
                <>
                  <span className="text-ink dark:text-cream font-medium">Ch. {book.currentChapter || 0}</span>
                  {book.chapterCount && <> of {book.chapterCount}</>}
                </>
              )}
            </span>
          </div>
          
          {/* Progress bar */}
          <div className="relative h-2 bg-parchment dark:bg-white/10 rounded-full overflow-hidden">
            <div
              className={`absolute inset-y-0 left-0 bg-gradient-to-r from-sage to-sage-light rounded-full transition-all duration-500 ease-out ${progressAnimating ? 'scale-y-110' : ''}`}
              style={{ width: `${progress}%` }}
            />
            <div 
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              style={{ width: '50%', animation: progressAnimating ? 'shimmer 0.6s ease-out' : 'none', backgroundSize: '200% 100%' }}
            />
          </div>

          {/* Quick progress buttons */}
          <div className="space-y-2">
            {/* Chapter button - prominent when tracking chapters OR when book has chapters */}
            {(book.trackingMode === 'chapters' || book.chapterCount) && (
              <button
                onClick={() => handleUpdateProgress(1, 'chapters')}
                className={`w-full py-4 rounded-xl text-sm font-medium transition-all duration-200 active:scale-[0.97] ${book.trackingMode === 'chapters' ? 'bg-ink dark:bg-cream text-cream dark:text-ink shadow-elevated' : 'bg-parchment/60 dark:bg-white/5 text-ink dark:text-cream hover:bg-parchment dark:hover:bg-white/10'} ${progressAnimating ? 'scale-95 opacity-80' : ''}`}
              >
                +1 chapter
              </button>
            )}
            
            {/* Page buttons - show if has pages and not in chapters-only mode */}
            {book.pageCount && (book.trackingMode !== 'chapters' || !book.chapterCount) && (
              <div className="flex gap-2">
                {[10, 25, 50].map((pages) => (
                  <button
                    key={pages}
                    onClick={() => handleUpdateProgress(pages, 'pages')}
                    className={`flex-1 py-3.5 rounded-xl text-sm font-medium bg-parchment/60 dark:bg-white/5 text-ink dark:text-cream hover:bg-parchment dark:hover:bg-white/10 active:scale-[0.97] transition-all duration-200 ${progressAnimating ? 'scale-95 opacity-80' : ''}`}
                  >
                    +{pages}
                  </button>
                ))}
              </div>
            )}
            
            {/* Secondary page buttons when in chapter mode */}
            {book.trackingMode === 'chapters' && book.pageCount && (
              <div className="flex gap-2 opacity-60">
                {[10, 25].map((pages) => (
                  <button
                    key={pages}
                    onClick={() => handleUpdateProgress(pages, 'pages')}
                    className={`flex-1 py-2.5 rounded-lg text-xs font-medium bg-parchment/40 dark:bg-white/5 text-muted hover:text-ink dark:hover:text-cream active:scale-[0.97] transition-all duration-200 ${progressAnimating ? 'scale-95 opacity-80' : ''}`}
                  >
                    +{pages} pg
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete */}
      {editing && (
        <button
          onClick={handleDelete}
          className="w-full py-3 text-ember/80 hover:text-ember font-medium transition-colors"
        >
          Remove from library
        </button>
      )}
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="px-6 pt-14">
      <div className="space-y-8">
        <div className="h-6 w-20 rounded bg-parchment/50 dark:bg-white/5 animate-pulse" />
        <div className="aspect-[2/3] w-36 mx-auto rounded-xl bg-parchment/50 dark:bg-white/5 animate-pulse" />
      </div>
    </div>
  );
}

function BookDetailWrapper({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <BookDetailContent id={id} />;
}

export default function BookDetail({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <BookDetailWrapper params={params} />
    </Suspense>
  );
}
