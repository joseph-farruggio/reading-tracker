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
const SHEET_MS = 280;
export const STATUS_TOAST_MS = 5000;
const TOAST_FADE_MS = 300;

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

export function StatusToast({
  confirmation,
  error,
}: {
  confirmation: string | null;
  error: string | null;
}) {
  const message = error || confirmation;
  const [shown, setShown] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [tone, setTone] = useState<'error' | 'ok'>('ok');

  useEffect(() => {
    if (message) {
      setShown(message);
      setOpen(true);
      setTone(error ? 'error' : 'ok');
      return;
    }
    setOpen(false);
    const timeout = window.setTimeout(() => setShown(null), TOAST_FADE_MS);
    return () => window.clearTimeout(timeout);
  }, [message, error]);

  if (!shown || typeof document === 'undefined') return null;

  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-28 z-[90] flex justify-center px-6">
      <p
        role="status"
        aria-live="polite"
        className={`max-w-[420px] rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium shadow-elevated transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0'
        } ${tone === 'error' ? 'text-ember' : 'text-sage'}`}
      >
        {shown}
      </p>
    </div>,
    document.body,
  );
}

export function AmendMissedDays({
  loggedDates,
  saving,
  onConfirm,
}: {
  loggedDates: string[];
  saving: boolean;
  onConfirm: (dates: string[]) => void;
}) {
  const [now, setNow] = useState<Date | null>(null);
  const [present, setPresent] = useState(false);
  const [entered, setEntered] = useState(false);
  const [monthCursor, setMonthCursor] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef(false);
  const afterCloseRef = useRef<(() => void) | null>(null);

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

  const finishClose = useCallback(() => {
    if (!closingRef.current) return;
    closingRef.current = false;
    setPresent(false);
    setSelected([]);
    const after = afterCloseRef.current;
    afterCloseRef.current = null;
    after?.();
    triggerRef.current?.focus({ preventScroll: true });
  }, []);

  const dismiss = useCallback((onClosed?: () => void) => {
    if (!present || closingRef.current) return;
    closingRef.current = true;
    afterCloseRef.current = onClosed ?? null;
    setEntered(false);
  }, [present]);

  const openCalendar = () => {
    if (present || closingRef.current) return;
    setSelected([]);
    setMonthCursor(Math.max(0, months.length - 1));
    setPresent(true);
  };

  useEffect(() => {
    if (!present) return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => {
        if (!closingRef.current) setEntered(true);
      });
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [present]);

  useEffect(() => {
    if (!present || entered || !closingRef.current) return;
    const timeout = window.setTimeout(finishClose, SHEET_MS + 20);
    return () => window.clearTimeout(timeout);
  }, [present, entered, finishClose]);

  useEffect(() => {
    if (!present) return;
    dialogRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [present, dismiss]);

  const month = months[Math.min(monthCursor, Math.max(months.length - 1, 0))];
  const cells = month && now ? monthGrid(month.year, month.monthIndex) : [];
  const canGoBack = monthCursor > 0;
  const canGoForward = monthCursor < months.length - 1;

  const toggle = (iso: string) => {
    if (!now || saving || missedDayKind(iso, loggedDates, now) !== 'missed') return;
    setSelected((current) =>
      current.includes(iso) ? current.filter((date) => date !== iso) : [...current, iso],
    );
  };

  const confirm = () => {
    const dates = selected.filter(
      (iso) => now && missedDayKind(iso, loggedDates, now) === 'missed',
    );
    dismiss(() => {
      if (dates.length > 0) onConfirm(dates);
    });
  };

  const sheet = present && now && month ? (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center"
      onClick={() => dismiss()}
    >
      <div
        className={`missed-sheet-scrim absolute inset-0 bg-ink/40 dark:bg-black/60 backdrop-blur-sm ${entered ? 'is-open' : ''}`}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="missed-day-title"
        tabIndex={-1}
        className={`missed-sheet-panel relative w-full max-w-[420px] max-h-[90dvh] overflow-y-auto bg-cream dark:bg-ink-light rounded-t-3xl px-5 pt-5 pb-10 outline-none ${entered ? 'is-open' : ''}`}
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
              const isSelected = selected.includes(cell.iso);
              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={saving}
                  aria-label={isSelected ? `${label}, selected` : label}
                  aria-pressed={isSelected}
                  onClick={() => toggle(cell.iso)}
                  className={`h-11 flex items-center justify-center disabled:opacity-50 ${faded ? 'opacity-70' : ''}`}
                >
                  <span
                    className={`w-10 h-10 flex items-center justify-center rounded-full text-[15px] font-medium tabular-nums active:scale-95 transition-all ${
                      isSelected
                        ? 'bg-ink dark:bg-cream text-cream dark:text-ink'
                        : 'text-ink dark:text-cream hover:bg-ink/5 dark:hover:bg-white/8'
                    }`}
                  >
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
          onClick={confirm}
          disabled={saving}
          className={`mt-3 w-full py-3 text-sm font-medium transition-colors disabled:opacity-50 ${
            selected.length > 0
              ? 'text-sage hover:text-sage-light'
              : 'text-muted hover:text-ink dark:hover:text-cream'
          }`}
        >
          Done
        </button>
      </div>
    </div>
  ) : null;

  if (missed.length === 0 && !sheet) return null;

  return (
    <>
      {missed.length > 0 ? (
        <button
          ref={triggerRef}
          type="button"
          disabled={saving}
          aria-haspopup="dialog"
          aria-expanded={present}
          onClick={openCalendar}
          className="text-xs tracking-wide text-muted uppercase hover:text-ink dark:hover:text-cream disabled:opacity-50 transition-colors"
        >
          Missed a day?
        </button>
      ) : null}
      {sheet && typeof document !== 'undefined' ? createPortal(sheet, document.body) : null}
    </>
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
