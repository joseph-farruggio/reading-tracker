'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { BookStatus } from '@/lib/types';
import { saveBook } from '@/lib/store';

export default function AddBook() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [status, setStatus] = useState<BookStatus>('want-to-read');
  const [pageCount, setPageCount] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim()) return;
    
    setSaving(true);
    
    const today = new Date().toISOString().split('T')[0];
    saveBook({
      title: title.trim(),
      author: author.trim(),
      coverUrl: coverUrl.trim() || undefined,
      status,
      pageCount: pageCount ? parseInt(pageCount) : undefined,
      currentPage: status === 'reading' ? 0 : undefined,
      startDate: status === 'reading' ? today : undefined,
    });

    router.push('/library');
  };

  const isValid = title.trim() && author.trim();

  return (
    <div className="px-6 pt-12 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-50">
          Add book
        </h1>
        <Link
          href="/library"
          className="p-2 -mr-2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            autoFocus
            className="w-full px-4 py-3.5 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
          />
          
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Author"
            className="w-full px-4 py-3.5 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
          />
        </div>

        <div className="space-y-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500">
            Status
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(['want-to-read', 'reading'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={`py-3 rounded-xl text-sm font-medium transition-all ${
                  status === s
                    ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                    : 'bg-stone-100 dark:bg-stone-900 text-stone-600 dark:text-stone-400'
                }`}
              >
                {s === 'want-to-read' ? 'Want to read' : 'Reading now'}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500">
            Optional
          </label>
          <input
            type="number"
            value={pageCount}
            onChange={(e) => setPageCount(e.target.value)}
            placeholder="Page count"
            min="1"
            className="w-full px-4 py-3.5 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
          />
          <input
            type="url"
            value={coverUrl}
            onChange={(e) => setCoverUrl(e.target.value)}
            placeholder="Cover image URL"
            className="w-full px-4 py-3.5 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
          />
        </div>

        <button
          type="submit"
          disabled={!isValid || saving}
          className="w-full py-4 rounded-2xl font-semibold text-base bg-stone-900 dark:bg-stone-50 text-white dark:text-stone-900 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] hover:bg-stone-800 dark:hover:bg-stone-200 transition-all"
        >
          {saving ? 'Adding...' : 'Add book'}
        </button>
      </form>
    </div>
  );
}
