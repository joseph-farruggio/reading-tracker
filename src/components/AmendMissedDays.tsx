'use client';

import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  missedDatesInWindow,
  missedDayKind,
  monthGrid,
  parseLocalIso,
  windowMonths,
} from '@/lib/streak';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function monthTitle(year: number, monthIndex: number) {
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(
    parseLocalIso(`${year}-${String(monthIndex + 1).padStart(2, '0')}-01`),
  );
}

function dateLabel(iso: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(parseLocalIso(iso));
}

export function AmendMissedDays({
  loggedDates,
  saving,
  error,
  confirmation,
  onPick,
}: {
  loggedDates: string[];
  saving: boolean;
  error: string | null;
  confirmation: string | null;
  onPick: (date: string) => void;
}) {
  const [now, setNow] = useState<Date | null>(null);
  const [open, setOpen] = useState(false);
  const [monthCursor, setMonthCursor] = useState(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startTransition(() => {
      setNow(new Date());
    });
  }, []);

  const missed = useMemo(
    () => (now ? missedDatesInWindow(loggedDates, now) : []),
    [loggedDates, now],
  );
  const months = useMemo(() => (now ? windowMonths(now) : []), [now]);

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  const openCalendar = () => {
    setMonthCursor(Math.max(0, months.length - 1));
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    dialogRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  if (missed.length === 0 && !confirmation && !error) return null;

  const month = months[Math.min(monthCursor, Math.max(months.length - 1, 0))];
  const cells = month && now ? monthGrid(month.year, month.monthIndex) : [];
  const canGoBack = monthCursor > 0;
  const canGoForward = monthCursor < months.length - 1;

  const pick = (iso: string) => {
    if (!now || saving || missedDayKind(iso, loggedDates, now) !== 'missed') return;
    close();
    onPick(iso);
  };

  const sheet = open && now && month ? (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center"
      onClick={close}
    >
      <div className="absolute inset-0 bg-ink/40 dark:bg-black/60 backdrop-blur-sm animate-fade-in" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="missed-day-title"
        tabIndex={-1}
        className="relative w-full max-w-[420px] max-h-[90dvh] overflow-y-auto bg-cream dark:bg-ink-light rounded-t-3xl px-5 pt-5 pb-10 animate-slide-up outline-none"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="w-12 h-1 bg-muted/30 rounded-full mx-auto mb-5" />

        <div className="flex items-center justify-between gap-3 mb-4">
          {months.length > 1 ? (
            <button
              type="button"
              aria-label="Previous month"
              disabled={!canGoBack}
              onClick={() => setMonthCursor((cursor) => Math.max(0, cursor - 1))}
              className="w-11 h-11 flex items-center justify-center rounded-full text-ink dark:text-cream disabled:opacity-20"
            >
              <Chevron direction="left" />
            </button>
          ) : (
            <span className="w-11" />
          )}
          <h2
            id="missed-day-title"
            className="font-display text-xl text-ink dark:text-cream text-center"
          >
            {monthTitle(month.year, month.monthIndex)}
          </h2>
          {months.length > 1 ? (
            <button
              type="button"
              aria-label="Next month"
              disabled={!canGoForward}
              onClick={() => setMonthCursor((cursor) => Math.min(months.length - 1, cursor + 1))}
              className="w-11 h-11 flex items-center justify-center rounded-full text-ink dark:text-cream disabled:opacity-20"
            >
              <Chevron direction="right" />
            </button>
          ) : (
            <span className="w-11" />
          )}
        </div>

        <div className="grid grid-cols-7 mb-1">
          {WEEKDAYS.map((day, index) => (
            <div
              key={`${day}-${index}`}
              className="h-8 flex items-center justify-center text-[11px] font-medium tracking-wide text-muted"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {cells.map((cell) => {
            const kind = missedDayKind(cell.iso, loggedDates, now);
            const day = Number(cell.iso.slice(8, 10));
            const faded = !cell.inMonth;
            const label = dateLabel(cell.iso);

            if (kind === 'missed') {
              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={saving}
                  aria-label={label}
                  onClick={() => pick(cell.iso)}
                  className={`h-11 flex items-center justify-center disabled:opacity-50 ${faded ? 'opacity-70' : ''}`}
                >
                  <span className="w-10 h-10 flex items-center justify-center rounded-full text-[15px] font-medium tabular-nums text-ink dark:text-cream hover:bg-ink/5 dark:hover:bg-white/8 active:scale-95 transition-all">
                    {day}
                  </span>
                </button>
              );
            }

            const ring = kind === 'today' ? 'ring-1 ring-inset ring-sage/50' : '';
            const fill =
              kind === 'logged'
                ? 'bg-sage text-cream'
                : faded || kind === 'outside'
                  ? 'text-muted/30'
                  : 'text-ink dark:text-cream';

            return (
              <div
                key={cell.iso}
                aria-label={
                  kind === 'logged'
                    ? `${label}, already logged`
                    : kind === 'today'
                      ? `${label}, today`
                      : undefined
                }
                aria-current={kind === 'today' ? 'date' : undefined}
                className="h-11 flex items-center justify-center"
              >
                <span
                  className={`w-10 h-10 flex items-center justify-center rounded-full text-[15px] tabular-nums ${ring} ${fill}`}
                >
                  {day}
                </span>
              </div>
            );
          })}
        </div>

        <p className="mt-4 text-center text-xs text-muted">Last 7 days only</p>
        <button
          type="button"
          onClick={close}
          className="mt-3 w-full py-3 text-sm font-medium text-muted hover:text-ink dark:hover:text-cream transition-colors"
        >
          Done
        </button>
      </div>
    </div>
  ) : null;

  return (
    <div className="space-y-3">
      {missed.length > 0 ? (
        <button
          ref={triggerRef}
          type="button"
          disabled={saving}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={openCalendar}
          className="text-xs tracking-wide text-muted uppercase hover:text-ink dark:hover:text-cream disabled:opacity-50 transition-colors"
        >
          Missed a day?
        </button>
      ) : null}
      {confirmation ? (
        <p className="text-sm font-medium text-sage">{confirmation}</p>
      ) : null}
      {error ? (
        <p className="text-sm text-ember">{error}</p>
      ) : null}
      {sheet && typeof document !== 'undefined' ? createPortal(sheet, document.body) : null}
    </div>
  );
}

function Chevron({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor">
      {direction === 'left' ? (
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
      )}
    </svg>
  );
}
