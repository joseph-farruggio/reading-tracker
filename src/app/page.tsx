'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Book } from '@/lib/types';
import { getReadingStats, hasReadToday, markReadOnDate, getCurrentlyReading, getSessions } from '@/lib/store';
import { AccountMenu } from '@/components/AccountMenu';
import { AmendMissedDays, StatusToast, STATUS_TOAST_MS } from '@/components/AmendMissedDays';
import { PageHeader } from '@/components/PageHeader';
import { useAuth } from '@/lib/auth';
import { labelMissedDate, localIsoDate, missedDayKind, readingDateErrorMessage } from '@/lib/streak';

function StreakFlame({ active }: { active: boolean }) {
  return (
    <div className={`relative ${active ? 'animate-ember' : ''}`}>
      <svg 
        width="32" 
        height="32" 
        viewBox="0 0 24 24" 
        className={active ? 'text-ember' : 'text-muted/30'}
      >
        <defs>
          <linearGradient id="flame-gradient" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="currentColor" />
            <stop offset="100%" stopColor={active ? '#e8a060' : 'currentColor'} />
          </linearGradient>
        </defs>
        <path 
          fill="url(#flame-gradient)"
          d="M12 23c-4.5 0-8-3.5-8-8 0-2.8 1.5-5.3 3.8-7.3.4-.3 1-.1 1.1.4.3 1.1.9 2.1 1.7 2.9.1-.9.4-1.8.9-2.6.8-1.4 2-2.5 3.3-3.4.4-.3 1 0 1.1.5.5 2.2 1.6 4.2 3.3 5.7C20.3 12.5 20 15.8 18.3 18.3 16.8 20.8 14.5 23 12 23z"
        />
      </svg>
      {active && (
        <div className="absolute inset-0 blur-xl bg-ember/30 -z-10" />
      )}
    </div>
  );
}

function AnimatedNumber({ value }: { value: number }) {
  const [displayValue, setDisplayValue] = useState(0);
  const prevValue = useRef(0);

  useEffect(() => {
    const start = prevValue.current;
    const end = value;
    const duration = 600;
    const startTime = Date.now();

    const animate = () => {
      const now = Date.now();
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(start + (end - start) * eased));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        prevValue.current = end;
      }
    };

    animate();
  }, [value]);

  return <span>{displayValue}</span>;
}

export default function Home() {
  const [streak, setStreak] = useState(0);
  const [readToday, setReadToday] = useState(false);
  const [currentBooks, setCurrentBooks] = useState<Book[]>([]);
  const [mounted, setMounted] = useState(false);
  const [showBookPicker, setShowBookPicker] = useState(false);
  const [pendingDates, setPendingDates] = useState<string[]>([]);
  const [justLogged, setJustLogged] = useState<string | null>(null);
  const [loggedDates, setLoggedDates] = useState<string[]>([]);
  const [savingDate, setSavingDate] = useState(false);
  const [amendError, setAmendError] = useState<string | null>(null);
  const [amendConfirmation, setAmendConfirmation] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { ready } = useAuth();

  const showAmendConfirmation = (text: string) => {
    setAmendConfirmation(text);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setAmendConfirmation(null), STATUS_TOAST_MS);
  };

  const refreshReading = async () => {
    const stats = await getReadingStats();
    const alreadyRead = await hasReadToday();
    const books = await getCurrentlyReading();
    const sessions = await getSessions();

    const bookLastRead = new Map<string, string>();
    sessions.forEach(s => {
      if (s.bookId && (!bookLastRead.has(s.bookId) || s.date > bookLastRead.get(s.bookId)!)) {
        bookLastRead.set(s.bookId, s.date);
      }
    });

    books.sort((a, b) => {
      const aDate = bookLastRead.get(a.id) || a.createdAt;
      const bDate = bookLastRead.get(b.id) || b.createdAt;
      return bDate.localeCompare(aDate);
    });

    setStreak(stats.currentStreak);
    setReadToday(alreadyRead);
    setLoggedDates([...new Set(sessions.map((session) => session.date))]);
    setCurrentBooks(books);
  };

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    (async () => {
    try {
      await refreshReading();
      if (cancelled) return;
    } catch (e) {
      console.error('Failed to load reading data:', e);
    } finally {
      if (!cancelled) setMounted(true);
    }
    })();
    return () => {
      cancelled = true;
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, [ready]);

  const logDates = async (dates: string[], bookId?: string) => {
    const unique = [...new Set(dates)];
    if (unique.length === 0) return;
    setSavingDate(true);
    setAmendError(null);
    try {
      for (const date of unique) {
        await markReadOnDate(date, bookId);
      }
      await refreshReading();
      const missedLogged = unique.filter((date) => date !== localIsoDate());
      if (missedLogged.length === 1) {
        showAmendConfirmation(`Logged ${labelMissedDate(missedLogged[0])}`);
      } else if (missedLogged.length > 1) {
        showAmendConfirmation(`Logged ${missedLogged.length} days`);
      }
    } catch (err) {
      try {
        await refreshReading();
      } catch {
        // Keep the original save error.
      }
      const message = err instanceof Error ? err.message : readingDateErrorMessage('invalid');
      setAmendError(message);
    } finally {
      setSavingDate(false);
      setShowBookPicker(false);
      setPendingDates([]);
    }
  };

  const handleLogReading = () => {
    if (readToday || savingDate) return;
    const today = localIsoDate();

    if (currentBooks.length === 0) {
      void logDates([today]);
      return;
    }

    if (currentBooks.length === 1) {
      handleSelectBook(currentBooks[0], [today]);
      return;
    }

    setPendingDates([today]);
    setShowBookPicker(true);
  };

  const handleSelectBook = (book: Book, dates = pendingDates) => {
    const toLog = dates.length > 0 ? dates : [localIsoDate()];
    if (toLog.length === 1 && toLog[0] === localIsoDate()) {
      setJustLogged(book.id);
      window.setTimeout(() => setJustLogged(null), 2000);
    }
    void logDates(toLog, book.id);
  };

  const handleMissedDates = (dates: string[]) => {
    if (savingDate) return;
    const valid = [...new Set(dates)].filter((date) => missedDayKind(date, loggedDates) === 'missed');
    if (valid.length === 0) return;
    setAmendConfirmation(null);
    if (toastTimer.current) {
      window.clearTimeout(toastTimer.current);
      toastTimer.current = null;
    }
    if (currentBooks.length <= 1) {
      void logDates(valid, currentBooks[0]?.id);
      return;
    }
    setPendingDates(valid);
    setShowBookPicker(true);
  };

  return (
    <div className="px-6 pt-14 space-y-8">
      <PageHeader title="Home" action={<AccountMenu />} />
      {/* Streak Hero */}
      <section className="text-center space-y-6 animate-fade-up">
        <div className="space-y-3">
          <div className="flex items-center justify-center gap-3">
            <StreakFlame active={streak > 0} />
          </div>
          
          <div className="relative">
            <div className="font-display text-[120px] leading-none tracking-tight text-ink dark:text-cream animate-count-up">
              <AnimatedNumber value={streak} />
            </div>
            <div className="absolute inset-0 font-display text-[120px] leading-none tracking-tight bg-gradient-to-b from-ink via-ink/80 to-ink/40 dark:from-cream dark:via-cream/80 dark:to-cream/40 bg-clip-text text-transparent animate-count-up">
              <AnimatedNumber value={streak} />
            </div>
          </div>
          
          <p className="text-sm tracking-wide text-muted uppercase">
            {streak === 1 ? 'Day' : 'Days'} of reading
          </p>
        </div>

        {readToday ? (
          <div className="py-5 rounded-2xl bg-sage/10 dark:bg-sage/20 text-sage font-medium text-[15px] flex items-center justify-center gap-2.5">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
            </svg>
            {justLogged ? 'Logged!' : 'Done for today'}
          </div>
        ) : (
          <button
            onClick={handleLogReading}
            disabled={savingDate}
            className="w-full py-5 rounded-2xl font-medium text-[15px] tracking-tight bg-ink dark:bg-cream text-cream dark:text-ink shadow-elevated hover:shadow-glow-sage active:scale-[0.98] disabled:opacity-50 transition-all duration-200"
          >
            I read today
          </button>
        )}

        {mounted ? (
          <AmendMissedDays
            loggedDates={loggedDates}
            saving={savingDate}
            onConfirm={handleMissedDates}
          />
        ) : null}
      </section>
      {mounted ? <StatusToast confirmation={amendConfirmation} error={amendError} /> : null}

      {/* Book Picker Modal */}
      {showBookPicker && (
        <div 
          className="fixed inset-0 z-[80] flex items-end justify-center"
          onClick={() => {
            setShowBookPicker(false);
            setPendingDates([]);
          }}
        >
          <div className="absolute inset-0 bg-ink/40 dark:bg-black/60 backdrop-blur-sm animate-fade-in" />
          
          <div 
            className="relative w-full max-w-[420px] bg-cream dark:bg-ink-light rounded-t-3xl p-6 pb-10 animate-slide-up"
            onClick={e => e.stopPropagation()}
          >
            <div className="w-12 h-1 bg-muted/30 rounded-full mx-auto mb-6" />
            
            <h2 className="font-display text-xl text-center text-ink dark:text-cream mb-2">
              What did you read?
            </h2>
            {pendingDates.length === 1 && pendingDates[0] !== localIsoDate() ? (
              <p className="text-center text-sm text-muted mb-6">
                {labelMissedDate(pendingDates[0])}
              </p>
            ) : pendingDates.length > 1 ? (
              <p className="text-center text-sm text-muted mb-6">
                {pendingDates.length} days
              </p>
            ) : (
              <div className="mb-6" />
            )}
            
            <div className="flex justify-center gap-4 flex-wrap">
              {currentBooks.map((book) => (
                <button
                  key={book.id}
                  onClick={() => handleSelectBook(book)}
                  className="group relative"
                >
                  <div className="relative">
                    {book.coverUrl ? (
                      <img
                        src={book.coverUrl}
                        alt={book.title}
                        className="w-20 h-28 object-cover rounded-xl shadow-book transition-transform duration-200 group-active:scale-95"
                      />
                    ) : (
                      <div className="w-20 h-28 bg-parchment dark:bg-white/10 rounded-xl shadow-book flex items-center justify-center transition-transform duration-200 group-active:scale-95">
                        <span className="font-display text-2xl text-muted/30">?</span>
                      </div>
                    )}
                    <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10" />
                  </div>
                  <p className="mt-2 text-xs text-center text-muted truncate max-w-20">
                    {book.title}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Currently Reading Section */}
      {currentBooks.length > 0 && !showBookPicker && (
        <section className="space-y-5 animate-fade-up stagger-2">
          <h2 className="font-display text-lg text-muted-dark dark:text-muted">
            Currently reading
          </h2>
          
          <div className="space-y-4">
            {currentBooks.slice(0, 2).map((book, index) => {
              const isChapterMode = book.trackingMode === 'chapters' && book.chapterCount;
              const progress = isChapterMode
                ? Math.round(((book.currentChapter || 0) / book.chapterCount!) * 100)
                : book.pageCount && book.currentPage
                  ? Math.round((book.currentPage / book.pageCount) * 100)
                  : book.chapterCount && book.currentChapter
                    ? Math.round((book.currentChapter / book.chapterCount) * 100)
                    : 0;

              return (
                <Link
                  key={book.id}
                  href={`/book/${book.id}`}
                  className={`block bg-[var(--bg-elevated)] rounded-2xl p-5 border border-[var(--border)] shadow-elevated animate-fade-up active:scale-[0.99] transition-transform ${justLogged === book.id ? 'ring-2 ring-sage' : ''}`}
                  style={{ animationDelay: `${0.3 + index * 0.1}s` }}
                >
                  <div className="flex gap-4">
                    <div className="shrink-0 relative">
                      {book.coverUrl ? (
                        <img
                          src={book.coverUrl}
                          alt=""
                          className="w-14 h-20 object-cover rounded-lg shadow-book"
                        />
                      ) : (
                        <div className="w-14 h-20 bg-parchment dark:bg-white/10 rounded-lg shadow-book flex items-center justify-center">
                          <span className="font-display text-2xl text-muted/50">?</span>
                        </div>
                      )}
                      <div className="absolute inset-0 rounded-lg ring-1 ring-inset ring-black/10 dark:ring-white/10" />
                    </div>
                    
                    <div className="flex-1 min-w-0 py-0.5">
                      <h3 className="font-medium text-[15px] leading-snug text-ink dark:text-cream truncate">
                        {book.title}
                      </h3>
                      <p className="text-sm text-muted truncate mt-0.5">
                        {book.author}
                      </p>
                      
                      {(book.pageCount || book.chapterCount) && (
                        <div className="mt-3 flex items-center gap-3">
                          <div className="flex-1 h-1.5 bg-parchment dark:bg-white/10 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-sage to-sage-light rounded-full transition-all duration-500 ease-out"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium tabular-nums text-muted text-right">
                            {isChapterMode || (!book.pageCount && book.chapterCount)
                              ? `Ch ${book.currentChapter || 0}`
                              : `${progress}%`
                            }
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
          
          {currentBooks.length > 2 && (
            <Link 
              href="/library?filter=reading" 
              className="block text-center text-sm text-sage font-medium py-2"
            >
              View all {currentBooks.length} books
            </Link>
          )}
        </section>
      )}

      {/* Empty State */}
      {currentBooks.length === 0 && (
        <section className="text-center py-8 animate-fade-up stagger-2">
          <p className="text-muted mb-5 font-display text-lg italic">
            Nothing on your nightstand
          </p>
          <Link
            href="/add"
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-sage bg-sage/8 hover:bg-sage/12 rounded-xl active:scale-[0.98] transition-all duration-200"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add a book
          </Link>
        </section>
      )}
    </div>
  );
}
