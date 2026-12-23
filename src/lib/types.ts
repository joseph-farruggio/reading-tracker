export type BookStatus = 'want-to-read' | 'reading' | 'read' | 'dnf';
export type TrackingMode = 'pages' | 'chapters';

export interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl?: string;
  status: BookStatus;
  trackingMode?: TrackingMode;
  pageCount?: number;
  currentPage?: number;
  chapterCount?: number;
  currentChapter?: number;
  startDate?: string;
  finishDate?: string | null;
  /** 1–12. Null means the reader skipped a finish date. */
  finishMonth?: number | null;
  finishYear?: number | null;
  genre?: string;
  reaction?: string;
  isPrivate?: boolean;
  createdAt: string;
}

export interface ReadingSession {
  id: string;
  bookId?: string;
  date: string;
  pagesRead?: number;
  chaptersRead?: number;
  durationMinutes?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface ReadingStats {
  currentStreak: number;
  bestStreak: number;
  booksReadThisYear: number;
  pagesReadThisYear: number;
  totalBooks: number;
}

export const STATUS_LABELS: Record<BookStatus, string> = {
  'want-to-read': 'Want to Read',
  'reading': 'Currently Reading',
  'read': 'Read',
  'dnf': 'Did Not Finish',
};

export const STATUS_COLORS: Record<BookStatus, string> = {
  'want-to-read': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  'reading': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  'read': 'bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-300',
  'dnf': 'bg-stone-100 text-stone-800 dark:bg-stone-900/30 dark:text-stone-300',
};
