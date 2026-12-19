'use client';

import { useState, useEffect, use, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Book, STATUS_LABELS, BookStatus } from '@/lib/types';
import { getBook, saveBook, deleteBook, markReadToday } from '@/lib/store';

function BookDetailContent({ id }: { id: string }) {
  const router = useRouter();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editPages, setEditPages] = useState('');

  useEffect(() => {
    const foundBook = getBook(id);
    if (foundBook) {
      setBook(foundBook);
      setEditTitle(foundBook.title);
      setEditAuthor(foundBook.author);
      setEditPages(foundBook.pageCount?.toString() || '');
    }
    setLoading(false);
  }, [id]);

  const handleUpdateProgress = (newPage: number) => {
    if (!book) return;
    const clamped = Math.max(0, Math.min(newPage, book.pageCount || newPage));
    const updated = saveBook({ ...book, currentPage: clamped });
    setBook(updated);
    
    const pagesRead = clamped - (book.currentPage || 0);
    if (pagesRead > 0) {
      markReadToday(book.id, pagesRead);
    }
  };

  const handleMarkFinished = () => {
    if (!book) return;
    const today = new Date().toISOString().split('T')[0];
    const updated = saveBook({
      ...book,
      status: 'read',
      currentPage: book.pageCount,
      finishDate: today,
    });
    setBook(updated);
  };

  const handleChangeStatus = (status: BookStatus) => {
    if (!book) return;
    const today = new Date().toISOString().split('T')[0];
    const updated = saveBook({
      ...book,
      status,
      startDate: status === 'reading' ? book.startDate || today : book.startDate,
      finishDate: status === 'read' ? today : undefined,
      currentPage: status === 'reading' ? book.currentPage || 0 : book.currentPage,
    });
    setBook(updated);
  };

  const handleSaveEdit = () => {
    if (!book || !editTitle.trim() || !editAuthor.trim()) return;
    const updated = saveBook({
      ...book,
      title: editTitle.trim(),
      author: editAuthor.trim(),
      pageCount: editPages ? parseInt(editPages) : undefined,
    });
    setBook(updated);
    setEditing(false);
  };

  const handleDelete = () => {
    if (!book) return;
    if (confirm('Delete this book?')) {
      deleteBook(book.id);
      router.push('/library');
    }
  };

  if (loading) {
    return (
      <div className="px-6 pt-12">
        <div className="animate-pulse space-y-6">
          <div className="h-6 bg-stone-100 dark:bg-stone-900 rounded w-20" />
          <div className="aspect-[2/3] w-32 bg-stone-100 dark:bg-stone-900 rounded-xl mx-auto" />
          <div className="h-8 bg-stone-100 dark:bg-stone-900 rounded w-48 mx-auto" />
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="px-6 pt-12 text-center">
        <p className="text-stone-400">Book not found</p>
        <button
          onClick={() => router.push('/library')}
          className="mt-4 text-emerald-600 dark:text-emerald-400 font-medium"
        >
          Back to library
        </button>
      </div>
    );
  }

  const progress = book.pageCount && book.currentPage
    ? Math.round((book.currentPage / book.pageCount) * 100)
    : 0;

  return (
    <div className="px-6 pt-12 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="p-2 -ml-2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
        </button>
        <button
          onClick={() => setEditing(!editing)}
          className="p-2 -mr-2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 transition-colors"
        >
          {editing ? (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Z" />
            </svg>
          )}
        </button>
      </div>

      {/* Cover & Info */}
      <div className="text-center space-y-4">
        {book.coverUrl ? (
          <img
            src={book.coverUrl}
            alt=""
            className="w-32 aspect-[2/3] object-cover rounded-xl mx-auto shadow-lg"
          />
        ) : (
          <div className="w-32 aspect-[2/3] bg-stone-100 dark:bg-stone-900 rounded-xl mx-auto flex items-center justify-center">
            <span className="text-4xl text-stone-300 dark:text-stone-700">📖</span>
          </div>
        )}

        {editing ? (
          <div className="space-y-3">
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full px-4 py-3 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl text-center text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
            <input
              type="text"
              value={editAuthor}
              onChange={(e) => setEditAuthor(e.target.value)}
              className="w-full px-4 py-3 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl text-center text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
            <input
              type="number"
              value={editPages}
              onChange={(e) => setEditPages(e.target.value)}
              placeholder="Pages"
              className="w-full px-4 py-3 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl text-center text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
            <button
              onClick={handleSaveEdit}
              className="w-full py-3 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-semibold rounded-xl active:scale-[0.98] transition-all"
            >
              Save
            </button>
          </div>
        ) : (
          <>
            <h1 className="text-xl font-bold text-stone-900 dark:text-stone-100">
              {book.title}
            </h1>
            <p className="text-stone-500 dark:text-stone-400">
              {book.author}
            </p>
          </>
        )}
      </div>

      {/* Status */}
      {!editing && (
        <div className="space-y-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500">
            Status
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['want-to-read', 'reading', 'read'] as const).map((s) => (
              <button
                key={s}
                onClick={() => handleChangeStatus(s)}
                className={`py-2.5 rounded-xl text-sm font-medium transition-all ${
                  book.status === s
                    ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                    : 'bg-stone-100 dark:bg-stone-900 text-stone-500 dark:text-stone-400'
                }`}
              >
                {s === 'want-to-read' ? 'Want' : s === 'reading' ? 'Reading' : 'Read'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Progress (if reading) */}
      {!editing && book.status === 'reading' && book.pageCount && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500">
              Progress
            </span>
            <span className="text-sm font-medium text-stone-600 dark:text-stone-400">
              {book.currentPage || 0} / {book.pageCount}
            </span>
          </div>
          
          <div className="h-2 bg-stone-100 dark:bg-stone-900 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex gap-2">
            {[10, 25, 50].map((pages) => (
              <button
                key={pages}
                onClick={() => handleUpdateProgress((book.currentPage || 0) + pages)}
                className="flex-1 py-3 bg-stone-100 dark:bg-stone-900 text-stone-700 dark:text-stone-300 font-medium rounded-xl active:scale-[0.98] transition-all"
              >
                +{pages}
              </button>
            ))}
          </div>

          <button
            onClick={handleMarkFinished}
            className="w-full py-3.5 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 font-semibold rounded-xl active:scale-[0.98] transition-all"
          >
            Mark finished
          </button>
        </div>
      )}

      {/* Delete */}
      {editing && (
        <button
          onClick={handleDelete}
          className="w-full py-3 text-red-500 font-medium"
        >
          Delete book
        </button>
      )}
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="px-6 pt-12">
      <div className="animate-pulse space-y-6">
        <div className="h-6 bg-stone-100 dark:bg-stone-900 rounded w-20" />
        <div className="aspect-[2/3] w-32 bg-stone-100 dark:bg-stone-900 rounded-xl mx-auto" />
        <div className="h-8 bg-stone-100 dark:bg-stone-900 rounded w-48 mx-auto" />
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
