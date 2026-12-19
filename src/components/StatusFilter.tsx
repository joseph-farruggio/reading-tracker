'use client';

import { BookStatus, STATUS_LABELS } from '@/lib/types';

interface StatusFilterProps {
  selected: BookStatus | 'all';
  onChange: (status: BookStatus | 'all') => void;
  counts?: Record<BookStatus | 'all', number>;
}

export function StatusFilter({ selected, onChange, counts }: StatusFilterProps) {
  const statuses: (BookStatus | 'all')[] = ['all', 'reading', 'want-to-read', 'read', 'dnf'];

  const getLabel = (status: BookStatus | 'all') => {
    if (status === 'all') return 'All Books';
    return STATUS_LABELS[status];
  };

  return (
    <div className="flex flex-wrap gap-2">
      {statuses.map((status) => (
        <button
          key={status}
          onClick={() => onChange(status)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            selected === status
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700'
          }`}
        >
          {getLabel(status)}
          {counts && counts[status] > 0 && (
            <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${
              selected === status
                ? 'bg-emerald-500'
                : 'bg-stone-200 dark:bg-stone-700'
            }`}>
              {counts[status]}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
