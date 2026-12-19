'use client';

import { useState, useEffect, use, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Book, STATUS_LABELS, STATUS_COLORS } from '@/lib/types';
import { getBook, saveBook, markReadToday } from '@/lib/store';
import { BookForm } from '@/components/BookForm';

function BookDetailContent({ id }: { id: string }) {
  const router = useRouter();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const foundBook = getBook(id);
    if (foundBook) {
      setBook(foundBook);
    }
    setLoading(false);
  }, [id]);

  const handleQuickProgress = (pages: number) => {
    if (!book) return;
    const newPage = Math.min((book.currentPage || 0) + pages, book.pageCount || 0);
    const updated = saveBook({ ...book, currentPage: newPage });
    setBook(updated);
    markReadToday(book.id, pages);
  };

  const handleMarkComplete = () => {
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

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-stone-200 dark:bg-stone-700 rounded w-48" />
          <div className="flex gap-8">
            <div className="w-48 h-72 bg-stone-200 dark:bg-stone-700 rounded-xl" />
            <div className="flex-1 space-y-4">
              <div className="h-6 bg-stone-200 dark:bg-stone-700 rounded w-3/4" />
              <div className="h-4 bg-stone-200 dark:bg-stone-700 rounded w-1/2" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 text-center">
        <span className="text-6xl mb-4 block">📚</span>
        <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100 mb-2">
          Book Not Found
        </h1>
        <p className="text-stone-600 dark:text-stone-400 mb-6">
          The book you&apos;re looking for doesn&apos;t exist.
        </p>
        <Link
          href="/library"
          className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors"
        >
          Back to Library
        </Link>
      </div>
    );
  }

  if (editing) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="mb-8">
          <button
            onClick={() => setEditing(false)}
            className="flex items-center gap-2 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors mb-4"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
            </svg>
            Back to Book
          </button>
          <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">
            Edit Book
          </h1>
        </div>

        <div className="bg-white dark:bg-stone-800 rounded-2xl p-6 shadow-sm border border-stone-200 dark:border-stone-700">
          <BookForm
            book={book}
            onSave={(updatedBook) => {
              setBook(updatedBook);
              setEditing(false);
            }}
          />
        </div>
      </div>
    );
  }

  const progress = book.pageCount && book.currentPage
    ? Math.round((book.currentPage / book.pageCount) * 100)
    : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors mb-6"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
        </svg>
        Back
      </button>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="shrink-0">
          {book.coverUrl ? (
            <img
              src={book.coverUrl}
              alt={book.title}
              className="w-48 h-72 object-cover rounded-xl shadow-lg"
            />
          ) : (
            <div className="w-48 h-72 bg-stone-100 dark:bg-stone-700 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-6xl">📖</span>
            </div>
          )}
        </div>

        <div className="flex-1 space-y-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-stone-900 dark:text-stone-100">
                  {book.title}
                </h1>
                <p className="text-xl text-stone-600 dark:text-stone-400 mt-1">
                  {book.author}
                </p>
              </div>
              <button
                onClick={() => setEditing(true)}
                className="px-4 py-2 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                </svg>
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className={`inline-block px-3 py-1 text-sm font-medium rounded-full ${STATUS_COLORS[book.status]}`}>
                {STATUS_LABELS[book.status]}
              </span>
              {book.pageCount && (
                <span className="inline-block px-3 py-1 text-sm font-medium rounded-full bg-stone-100 text-stone-700 dark:bg-stone-700 dark:text-stone-300">
                  {book.pageCount} pages
                </span>
              )}
            </div>
          </div>

          {book.status === 'reading' && book.pageCount && (
            <div className="bg-white dark:bg-stone-800 rounded-xl p-5 border border-stone-200 dark:border-stone-700">
              <h2 className="font-semibold text-stone-900 dark:text-stone-100 mb-4">
                Reading Progress
              </h2>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-stone-600 dark:text-stone-400">
                      Page {book.currentPage || 0} of {book.pageCount}
                    </span>
                    <span className="font-medium text-stone-900 dark:text-stone-100">
                      {progress}%
                    </span>
                  </div>
                  <div className="h-3 bg-stone-200 dark:bg-stone-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleQuickProgress(10)}
                    className="px-4 py-2 bg-stone-100 hover:bg-stone-200 dark:bg-stone-700 dark:hover:bg-stone-600 text-stone-700 dark:text-stone-300 rounded-lg transition-colors text-sm font-medium"
                  >
                    +10 pages
                  </button>
                  <button
                    onClick={() => handleQuickProgress(25)}
                    className="px-4 py-2 bg-stone-100 hover:bg-stone-200 dark:bg-stone-700 dark:hover:bg-stone-600 text-stone-700 dark:text-stone-300 rounded-lg transition-colors text-sm font-medium"
                  >
                    +25 pages
                  </button>
                  <button
                    onClick={() => handleQuickProgress(50)}
                    className="px-4 py-2 bg-stone-100 hover:bg-stone-200 dark:bg-stone-700 dark:hover:bg-stone-600 text-stone-700 dark:text-stone-300 rounded-lg transition-colors text-sm font-medium"
                  >
                    +50 pages
                  </button>
                  <button
                    onClick={handleMarkComplete}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors text-sm font-medium"
                  >
                    Mark Complete
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-stone-800 rounded-xl p-5 border border-stone-200 dark:border-stone-700">
            <h2 className="font-semibold text-stone-900 dark:text-stone-100 mb-4">
              Details
            </h2>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              {book.startDate && (
                <>
                  <dt className="text-stone-500 dark:text-stone-400">Started</dt>
                  <dd className="text-stone-900 dark:text-stone-100">
                    {new Date(book.startDate).toLocaleDateString()}
                  </dd>
                </>
              )}
              {book.finishDate && (
                <>
                  <dt className="text-stone-500 dark:text-stone-400">Finished</dt>
                  <dd className="text-stone-900 dark:text-stone-100">
                    {new Date(book.finishDate).toLocaleDateString()}
                  </dd>
                </>
              )}
              <dt className="text-stone-500 dark:text-stone-400">Added</dt>
              <dd className="text-stone-900 dark:text-stone-100">
                {new Date(book.createdAt).toLocaleDateString()}
              </dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-stone-200 dark:bg-stone-700 rounded w-48" />
        <div className="flex gap-8">
          <div className="w-48 h-72 bg-stone-200 dark:bg-stone-700 rounded-xl" />
          <div className="flex-1 space-y-4">
            <div className="h-6 bg-stone-200 dark:bg-stone-700 rounded w-3/4" />
            <div className="h-4 bg-stone-200 dark:bg-stone-700 rounded w-1/2" />
          </div>
        </div>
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
