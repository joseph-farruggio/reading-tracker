'use client';

import { filterNewBooks } from './csv-import';
import { hydrateFinish, resolvedFinish } from './finish-date';
import { LOCAL_BOOKS_KEY, LOCAL_MIGRATED_KEY, LOCAL_SESSIONS_KEY } from './local-import';
import {
  computeStreak,
  localIsoDate,
  missedDatesInWindow,
  readingDateError,
  readingDateErrorMessage,
} from './streak';
import { Book, ReadingSession, ReadingStats } from './types';
import {
  appendRemoteBooks,
  createRemoteSession,
  deleteRemoteBook,
  fetchBooks,
  fetchSessions,
  saveRemoteBook,
} from './remote';

let remoteMode = false;

export function setRemoteMode(enabled: boolean) {
  remoteMode = enabled;
}

export function isRemoteMode() {
  return remoteMode;
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
}

export function getLocalBooks(): Book[] {
  return getFromStorage<Book[]>(LOCAL_BOOKS_KEY, []).map(hydrateFinish);
}

export function getLocalSessions(): ReadingSession[] {
  return getFromStorage<ReadingSession[]>(LOCAL_SESSIONS_KEY, []);
}

export function hasLocalLibrary(): boolean {
  return getLocalBooks().length > 0 || getLocalSessions().length > 0;
}

export function clearLocalLibrary(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(LOCAL_BOOKS_KEY);
  localStorage.removeItem(LOCAL_SESSIONS_KEY);
  localStorage.removeItem(LOCAL_MIGRATED_KEY);
}

export async function getBooks(): Promise<Book[]> {
  if (remoteMode) return fetchBooks();
  return getLocalBooks();
}

export async function getBook(id: string): Promise<Book | undefined> {
  const books = await getBooks();
  return books.find((book) => book.id === id);
}

export async function saveBook(book: Omit<Book, 'id' | 'createdAt'> & { id?: string }): Promise<Book> {
  if (remoteMode) {
    const payload: Book = {
      ...book,
      id: book.id || generateId(),
      createdAt: new Date().toISOString(),
    };
    return saveRemoteBook(payload);
  }

  const books = getLocalBooks();

  if (book.id) {
    const index = books.findIndex((b) => b.id === book.id);
    if (index !== -1) {
      const existingBook = books[index];
      const updatedBook = { ...existingBook, ...book };
      books[index] = updatedBook;
      setToStorage(LOCAL_BOOKS_KEY, books);
      return updatedBook;
    }
  }

  const newBook: Book = {
    ...book,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  books.push(newBook);
  setToStorage(LOCAL_BOOKS_KEY, books);
  return newBook;
}

export async function deleteBook(id: string): Promise<void> {
  if (remoteMode) {
    await deleteRemoteBook(id);
    return;
  }

  const books = getLocalBooks().filter((book) => book.id !== id);
  setToStorage(LOCAL_BOOKS_KEY, books);

  const sessions = getLocalSessions().filter((session) => session.bookId !== id);
  setToStorage(LOCAL_SESSIONS_KEY, sessions);
}

export async function getSessions(): Promise<ReadingSession[]> {
  if (remoteMode) return fetchSessions();
  return getLocalSessions();
}

export async function getSessionsByDate(date: string): Promise<ReadingSession[]> {
  const sessions = await getSessions();
  return sessions.filter((session) => session.date === date);
}

export async function logReadingSession(session: Omit<ReadingSession, 'id'>): Promise<ReadingSession> {
  const newSession: ReadingSession = {
    ...session,
    id: generateId(),
  };

  if (remoteMode) {
    return createRemoteSession(newSession);
  }

  const sessions = getLocalSessions();
  sessions.push(newSession);
  setToStorage(LOCAL_SESSIONS_KEY, sessions);
  return newSession;
}

export async function hasReadOnDate(date: string): Promise<boolean> {
  const sessions = await getSessions();
  return sessions.some((session) => session.date === date);
}

export async function hasReadToday(): Promise<boolean> {
  return hasReadOnDate(localIsoDate());
}

export async function markReadOnDate(
  date: string,
  bookId?: string,
  pagesRead?: number,
  chaptersRead?: number,
): Promise<ReadingSession> {
  const error = readingDateError(date);
  if (error) throw new Error(readingDateErrorMessage(error));
  return logReadingSession({ bookId, date, pagesRead, chaptersRead });
}

export async function markReadToday(bookId?: string, pagesRead?: number, chaptersRead?: number): Promise<ReadingSession> {
  return markReadOnDate(localIsoDate(), bookId, pagesRead, chaptersRead);
}

export async function getMissedReadingDates(): Promise<string[]> {
  const sessions = await getSessions();
  return missedDatesInWindow(sessions.map((session) => session.date));
}

export async function getReadingStats(): Promise<ReadingStats> {
  const books = await getBooks();
  const sessions = await getSessions();
  const thisYear = new Date().getFullYear();

  const { current: currentStreak, best: bestStreak } = computeStreak(sessions.map((s) => s.date));

  const booksReadThisYear = books.filter((book) => {
    if (book.status !== 'read') return false;
    const finish = resolvedFinish(book);
    return finish?.year === thisYear;
  }).length;

  const pagesReadThisYear = sessions
    .filter((s) => s.date.startsWith(String(thisYear)))
    .reduce((sum, s) => sum + (s.pagesRead || 0), 0);

  return {
    currentStreak,
    bestStreak,
    booksReadThisYear,
    pagesReadThisYear,
    totalBooks: books.length,
  };
}

export async function getRecentActivity(): Promise<ReadingSession[]> {
  const sessions = await getSessions();
  return sessions.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
}

export async function getCurrentlyReading(): Promise<Book[]> {
  const books = await getBooks();
  return books.filter((book) => book.status === 'reading');
}

export async function importBooks(incoming: Book[]): Promise<{ added: Book[]; skipped: number }> {
  const prepared = incoming.map((book) =>
    hydrateFinish({
      ...book,
      id: book.id || generateId(),
      createdAt: book.createdAt || new Date().toISOString(),
    }),
  );
  const existing = await getBooks();
  const { added, skipped } = filterNewBooks(prepared, existing);
  if (added.length === 0) return { added: [], skipped };

  if (remoteMode) {
    const result = await appendRemoteBooks(added);
    return { added: result.books, skipped: skipped + result.skipped };
  }

  const books = getLocalBooks();
  books.push(...added);
  setToStorage(LOCAL_BOOKS_KEY, books);
  return { added, skipped };
}
