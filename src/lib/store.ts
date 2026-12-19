'use client';

import { Book, ReadingSession, ReadingStats } from './types';

const BOOKS_KEY = 'reading-tracker-books';
const SESSIONS_KEY = 'reading-tracker-sessions';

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

export function getBooks(): Book[] {
  return getFromStorage<Book[]>(BOOKS_KEY, []);
}

export function getBook(id: string): Book | undefined {
  return getBooks().find(book => book.id === id);
}

export function saveBook(book: Omit<Book, 'id' | 'createdAt'> & { id?: string }): Book {
  const books = getBooks();
  
  if (book.id) {
    const index = books.findIndex(b => b.id === book.id);
    if (index !== -1) {
      const existingBook = books[index];
      const updatedBook = { ...existingBook, ...book };
      books[index] = updatedBook;
      setToStorage(BOOKS_KEY, books);
      return updatedBook;
    }
  }
  
  const newBook: Book = {
    ...book,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  books.push(newBook);
  setToStorage(BOOKS_KEY, books);
  return newBook;
}

export function deleteBook(id: string): void {
  const books = getBooks().filter(book => book.id !== id);
  setToStorage(BOOKS_KEY, books);
  
  const sessions = getSessions().filter(session => session.bookId !== id);
  setToStorage(SESSIONS_KEY, sessions);
}

export function getSessions(): ReadingSession[] {
  return getFromStorage<ReadingSession[]>(SESSIONS_KEY, []);
}

export function getSessionsByDate(date: string): ReadingSession[] {
  return getSessions().filter(session => session.date === date);
}

export function logReadingSession(session: Omit<ReadingSession, 'id'>): ReadingSession {
  const sessions = getSessions();
  const newSession: ReadingSession = {
    ...session,
    id: generateId(),
  };
  sessions.push(newSession);
  setToStorage(SESSIONS_KEY, sessions);
  return newSession;
}

export function hasReadToday(): boolean {
  const today = new Date().toISOString().split('T')[0];
  return getSessions().some(session => session.date === today);
}

export function markReadToday(bookId?: string, pagesRead?: number, chaptersRead?: number): ReadingSession {
  const today = new Date().toISOString().split('T')[0];
  return logReadingSession({ bookId, date: today, pagesRead, chaptersRead });
}

function getDateStreak(dates: Set<string>): { current: number; best: number } {
  if (dates.size === 0) return { current: 0, best: 0 };
  
  const sortedDates = Array.from(dates).sort().reverse();
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  
  let current = 0;
  let best = 0;
  let streak = 0;
  let checkDate = new Date(sortedDates[0]);
  
  if (sortedDates[0] !== today && sortedDates[0] !== yesterday) {
    current = 0;
  } else {
    for (const dateStr of sortedDates) {
      const expectedDate = checkDate.toISOString().split('T')[0];
      if (dateStr === expectedDate) {
        streak++;
        checkDate = new Date(checkDate.getTime() - 86400000);
      } else {
        if (current === 0) current = streak;
        best = Math.max(best, streak);
        streak = 1;
        checkDate = new Date(dateStr);
        checkDate = new Date(checkDate.getTime() - 86400000);
      }
    }
    if (current === 0) current = streak;
    best = Math.max(best, streak);
  }
  
  return { current, best };
}

export function getReadingStats(): ReadingStats {
  const books = getBooks();
  const sessions = getSessions();
  const thisYear = new Date().getFullYear();
  
  const sessionDates = new Set(sessions.map(s => s.date));
  const { current: currentStreak, best: bestStreak } = getDateStreak(sessionDates);
  
  const booksReadThisYear = books.filter(book => {
    if (book.status !== 'read' || !book.finishDate) return false;
    return new Date(book.finishDate).getFullYear() === thisYear;
  }).length;
  
  const pagesReadThisYear = sessions
    .filter(s => new Date(s.date).getFullYear() === thisYear)
    .reduce((sum, s) => sum + (s.pagesRead || 0), 0);
  
  return {
    currentStreak,
    bestStreak,
    booksReadThisYear,
    pagesReadThisYear,
    totalBooks: books.length,
  };
}

export function getRecentActivity(): ReadingSession[] {
  return getSessions()
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 10);
}

export function getCurrentlyReading(): Book[] {
  return getBooks().filter(book => book.status === 'reading');
}
