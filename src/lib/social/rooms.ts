import {
  compareFinishNewestFirst,
  formatMonthYear,
  isRecentlyFinished,
  resolvedFinish,
} from '../finish-date';
import { SocialBook } from './types';

export const RECENTLY_FINISHED_DAYS = 28;
const EVENING_START_HOUR = 17;
const LIVE_UNTIL_HOUR = 4;

function startOfLocalDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Evening window: 5pm until 4am the next morning, in local time. */
export function liveTonightWindow(now = new Date()): { start: Date; end: Date } {
  const start = startOfLocalDay(now);
  if (now.getHours() < LIVE_UNTIL_HOUR) {
    start.setDate(start.getDate() - 1);
  }
  start.setHours(EVENING_START_HOUR, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  end.setHours(LIVE_UNTIL_HOUR, 0, 0, 0);
  return { start, end };
}

/**
 * A cover feels live if they logged during this evening's window
 * (5pm–4am). Inferred, never announced.
 */
export function isLiveTonight(lastLoggedAt?: string, now = new Date()): boolean {
  if (!lastLoggedAt) return false;
  const logged = new Date(lastLoggedAt);
  if (Number.isNaN(logged.getTime())) return false;
  const { start, end } = liveTonightWindow(now);
  return logged >= start && logged < end && now >= start && now < end;
}

function logTime(book: SocialBook): string {
  return book.lastLoggedAt || book.startDate || '';
}

/** Currently reading, newest log first. Small on purpose. */
export function getCurrentlyReading(books: SocialBook[]): SocialBook[] {
  return books
    .filter((book) => book.status === 'reading')
    .sort((a, b) => logTime(b).localeCompare(logTime(a)));
}

/**
 * Finished in the last few weeks. DNF is not mixed in as a finish.
 */
export function getRecentlyFinished(
  books: SocialBook[],
  now = new Date(),
  withinDays = RECENTLY_FINISHED_DAYS,
): SocialBook[] {
  return books
    .filter((book) => book.status === 'read' && isRecentlyFinished(book, now, withinDays))
    .sort(compareFinishNewestFirst);
}

/** Everything finished, newest finish first. Skip-dated books sort last. No want-to-read, no DNF. */
export function getBookshelf(books: SocialBook[]): SocialBook[] {
  return books
    .filter((book) => book.status === 'read')
    .sort(compareFinishNewestFirst);
}

/** Genres present on the bookshelf, for filter pills. */
export function getBookshelfGenres(books: SocialBook[]): string[] {
  const genres = new Set<string>();
  for (const book of getBookshelf(books)) {
    if (book.genre) genres.add(book.genre);
  }
  return Array.from(genres).sort((a, b) => a.localeCompare(b));
}

export function filterBookshelf(books: SocialBook[], genre: string | 'all'): SocialBook[] {
  const shelf = getBookshelf(books);
  if (genre === 'all') return shelf;
  return shelf.filter((book) => book.genre === genre);
}

export function formatSharedDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatSharedDateRange(book: SocialBook): string | null {
  const finish = resolvedFinish(book);
  const finishLabel = finish ? formatMonthYear(finish.month, finish.year) : null;
  if (book.startDate && finishLabel) {
    return `${formatSharedDate(book.startDate)} – ${finishLabel}`;
  }
  if (finishLabel) {
    return `Finished ${finishLabel}`;
  }
  if (book.startDate) {
    return `Started ${formatSharedDate(book.startDate)}`;
  }
  return null;
}

