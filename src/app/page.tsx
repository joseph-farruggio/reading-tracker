'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Book } from '@/lib/types';
import { getReadingStats, hasReadToday, markReadToday, getCurrentlyReading, saveBook } from '@/lib/store';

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

function AnimatedNumber({ value, className }: { value: number; className?: string }) {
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

  return <span className={className}>{displayValue}</span>;
}

export default function Home() {
  const [streak, setStreak] = useState(0);
  const [readToday, setReadToday] = useState(false);
  const [currentBooks, setCurrentBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [pressing, setPressing] = useState(false);
  const [justLogged, setJustLogged] = useState(false);

  useEffect(() => {
    const stats = getReadingStats();
    setStreak(stats.currentStreak);
    setReadToday(hasReadToday());
    setCurrentBooks(getCurrentlyReading());
    setLoading(false);
  }, []);

  const handleLogReading = () => {
    if (readToday) return;
    setPressing(true);
    
    setTimeout(() => {
      markReadToday();
      setReadToday(true);
      setStreak(s => s + 1);
      setJustLogged(true);
      setPressing(false);
      
      setTimeout(() => setJustLogged(false), 2000);
    }, 150);
  };

  const handleMarkFinished = (book: Book) => {
    const today = new Date().toISOString().split('T')[0];
    saveBook({
      ...book,
      status: 'read',
      currentPage: book.pageCount,
      finishDate: today,
    });
    setCurrentBooks(currentBooks.filter(b => b.id !== book.id));
  };

  if (loading) {
    return (
      <div className="px-6 pt-16">
        <div className="space-y-8">
          <div className="h-48 rounded-3xl bg-gradient-to-b from-parchment/50 to-transparent dark:from-white/5 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 pt-16 space-y-12">
      {/* Streak Hero */}
      <section className="text-center space-y-8 opacity-0 animate-fade-up">
        <div className="space-y-3">
          <div className="flex items-center justify-center gap-3">
            <StreakFlame active={streak > 0} />
          </div>
          
          <div className="relative">
            <div className="font-display text-[120px] leading-none tracking-tight text-ink dark:text-cream opacity-0 animate-count-up">
              <AnimatedNumber value={streak} />
            </div>
            <div className="absolute inset-0 font-display text-[120px] leading-none tracking-tight bg-gradient-to-b from-ink via-ink/80 to-ink/40 dark:from-cream dark:via-cream/80 dark:to-cream/40 bg-clip-text text-transparent opacity-0 animate-count-up">
              <AnimatedNumber value={streak} />
            </div>
          </div>
          
          <p className="text-sm tracking-wide text-muted uppercase">
            {streak === 1 ? 'Day' : 'Days'} of reading
          </p>
        </div>

        {/* Log Button */}
        <button
          onClick={handleLogReading}
          disabled={readToday}
          className={`
            relative w-full py-5 rounded-2xl font-medium text-[15px] tracking-tight
            transition-all duration-300 ease-out
            ${readToday 
              ? 'bg-sage/10 text-sage dark:bg-sage/20' 
              : 'bg-ink dark:bg-cream text-cream dark:text-ink shadow-elevated hover:shadow-glow-sage'
            }
            ${pressing ? 'scale-[0.97]' : 'active:scale-[0.98]'}
            ${justLogged ? 'animate-pulse-glow' : ''}
          `}
        >
          {readToday ? (
            <span className="flex items-center justify-center gap-2.5">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
              Logged today
            </span>
          ) : (
            <span className="relative">
              I read today
              <span className="absolute -right-6 top-0 text-[10px] opacity-50">↵</span>
            </span>
          )}
        </button>
      </section>

      {/* Currently Reading */}
      {currentBooks.length > 0 && (
        <section className="space-y-5 opacity-0 animate-fade-up stagger-2">
          <h2 className="font-display text-lg text-muted-dark dark:text-muted">
            Currently reading
          </h2>
          
          <div className="space-y-4">
            {currentBooks.map((book, index) => {
              const progress = book.pageCount && book.currentPage
                ? Math.round((book.currentPage / book.pageCount) * 100)
                : 0;

              return (
                <div
                  key={book.id}
                  className={`
                    group bg-[var(--bg-elevated)] rounded-2xl p-5 
                    border border-[var(--border)]
                    shadow-elevated
                    opacity-0 animate-fade-up
                  `}
                  style={{ animationDelay: `${0.3 + index * 0.1}s` }}
                >
                  <div className="flex gap-4">
                    <Link href={`/book/${book.id}`} className="shrink-0">
                      <div className="relative">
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
                    </Link>
                    
                    <div className="flex-1 min-w-0 py-0.5">
                      <Link href={`/book/${book.id}`} className="block group/title">
                        <h3 className="font-medium text-[15px] leading-snug text-ink dark:text-cream truncate group-hover/title:text-sage transition-colors">
                          {book.title}
                        </h3>
                      </Link>
                      <p className="text-sm text-muted truncate mt-0.5">
                        {book.author}
                      </p>
                      
                      {book.pageCount && (
                        <div className="mt-3 flex items-center gap-3">
                          <div className="flex-1 h-1.5 bg-parchment dark:bg-white/10 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-sage to-sage-light rounded-full transition-all duration-500 ease-out"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium tabular-nums text-muted w-9 text-right">
                            {progress}%
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <button
                    onClick={() => handleMarkFinished(book)}
                    className="
                      mt-4 w-full py-3 rounded-xl
                      text-sm font-medium text-sage
                      bg-sage/8 hover:bg-sage/12
                      active:scale-[0.98]
                      transition-all duration-200
                    "
                  >
                    Mark as finished
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Empty State */}
      {currentBooks.length === 0 && (
        <section className="text-center py-8 opacity-0 animate-fade-up stagger-2">
          <p className="text-muted mb-5 font-display text-lg italic">
            Nothing on your nightstand
          </p>
          <Link
            href="/add"
            className="
              inline-flex items-center gap-2 px-6 py-3
              text-sm font-medium text-sage
              bg-sage/8 hover:bg-sage/12
              rounded-xl
              active:scale-[0.98]
              transition-all duration-200
            "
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
