'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Book, BookStatus, STATUS_LABELS } from '@/lib/types';
import { saveBook, deleteBook } from '@/lib/store';

interface BookFormProps {
  book?: Book;
  onSave?: (book: Book) => void;
}

export function BookForm({ book, onSave }: BookFormProps) {
  const router = useRouter();
  const isEditing = !!book;

  const [formData, setFormData] = useState({
    title: book?.title || '',
    author: book?.author || '',
    coverUrl: book?.coverUrl || '',
    status: book?.status || 'want-to-read' as BookStatus,
    pageCount: book?.pageCount?.toString() || '',
    currentPage: book?.currentPage?.toString() || '',
    startDate: book?.startDate || '',
    finishDate: book?.finishDate || '',
  });

  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const savedBook = saveBook({
        id: book?.id,
        title: formData.title.trim(),
        author: formData.author.trim(),
        coverUrl: formData.coverUrl.trim() || undefined,
        status: formData.status,
        pageCount: formData.pageCount ? parseInt(formData.pageCount) : undefined,
        currentPage: formData.currentPage ? parseInt(formData.currentPage) : undefined,
        startDate: formData.startDate || undefined,
        finishDate: formData.finishDate || undefined,
      });

      if (onSave) {
        onSave(savedBook);
      } else {
        router.push('/library');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (book && confirm('Are you sure you want to delete this book?')) {
      deleteBook(book.id);
      router.push('/library');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
            Title *
          </label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
            placeholder="Enter book title"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
            Author *
          </label>
          <input
            type="text"
            required
            value={formData.author}
            onChange={(e) => setFormData({ ...formData, author: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
            placeholder="Enter author name"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
            Cover Image URL
          </label>
          <input
            type="url"
            value={formData.coverUrl}
            onChange={(e) => setFormData({ ...formData, coverUrl: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
            placeholder="https://example.com/cover.jpg"
          />
          {formData.coverUrl && (
            <div className="mt-3">
              <img
                src={formData.coverUrl}
                alt="Cover preview"
                className="h-32 rounded-lg shadow-sm object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
            Status
          </label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as BookStatus })}
            className="w-full px-4 py-3 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
          >
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
            Total Pages
          </label>
          <input
            type="number"
            min="0"
            value={formData.pageCount}
            onChange={(e) => setFormData({ ...formData, pageCount: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
            placeholder="e.g. 320"
          />
        </div>

        {formData.status === 'reading' && (
          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
              Current Page
            </label>
            <input
              type="number"
              min="0"
              max={formData.pageCount || undefined}
              value={formData.currentPage}
              onChange={(e) => setFormData({ ...formData, currentPage: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              placeholder="e.g. 150"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
            Start Date
          </label>
          <input
            type="date"
            value={formData.startDate}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
          />
        </div>

        {(formData.status === 'read' || formData.status === 'dnf') && (
          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
              Finish Date
            </label>
            <input
              type="date"
              value={formData.finishDate}
              onChange={(e) => setFormData({ ...formData, finishDate: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 pt-4 border-t border-stone-200 dark:border-stone-700">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-medium rounded-lg transition-colors shadow-sm"
        >
          {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Book'}
        </button>

        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-3 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 font-medium transition-colors"
        >
          Cancel
        </button>

        {isEditing && (
          <button
            type="button"
            onClick={handleDelete}
            className="ml-auto px-6 py-3 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 font-medium transition-colors"
          >
            Delete Book
          </button>
        )}
      </div>
    </form>
  );
}
