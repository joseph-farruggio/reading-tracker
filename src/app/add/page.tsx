'use client';

import { BookForm } from '@/components/BookForm';

export default function AddBook() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">
          Add a Book
        </h1>
        <p className="text-stone-600 dark:text-stone-400 mt-1">
          Add a new book to your library.
        </p>
      </div>

      <div className="bg-white dark:bg-stone-800 rounded-2xl p-6 shadow-sm border border-stone-200 dark:border-stone-700">
        <BookForm />
      </div>
    </div>
  );
}
