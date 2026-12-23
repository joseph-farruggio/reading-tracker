'use client';

import { labelMissedDate } from '@/lib/streak';

export function AmendMissedDays({
  dates,
  saving,
  error,
  confirmation,
  onPick,
}: {
  dates: string[];
  saving: boolean;
  error: string | null;
  confirmation: string | null;
  onPick: (date: string) => void;
}) {
  if (dates.length === 0 && !confirmation && !error) return null;

  return (
    <div className="space-y-3">
      {dates.length > 0 ? (
        <>
          <p className="text-xs tracking-wide text-muted uppercase">
            Missed a day?
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {dates.map((date) => (
              <button
                key={date}
                type="button"
                disabled={saving}
                onClick={() => onPick(date)}
                className="px-3.5 py-2 rounded-xl text-sm font-medium text-ink dark:text-cream bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-sage/40 hover:bg-sage/8 disabled:opacity-50 active:scale-[0.98] transition-all duration-200"
              >
                {labelMissedDate(date)}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted">
            Last 7 days only. No future dates.
          </p>
        </>
      ) : null}
      {confirmation ? (
        <p className="text-sm font-medium text-sage">{confirmation}</p>
      ) : null}
      {error ? (
        <p className="text-sm text-ember">{error}</p>
      ) : null}
    </div>
  );
}
