'use client';

import { finishYearOptions, MONTH_NAMES } from '@/lib/finish-date';

const selectClass = `
  flex-1 px-3 py-2.5 rounded-xl text-sm font-medium
  bg-[var(--bg-elevated)] border border-[var(--border)]
  text-ink dark:text-cream
  focus:outline-none focus:border-sage/40 focus:ring-4 focus:ring-sage/5
  transition-all duration-200
`;

export function FinishDatePickers({
  month,
  year,
  onMonth,
  onYear,
  undated = false,
  onSkip,
}: {
  month: number;
  year: number;
  onMonth: (month: number) => void;
  onYear: (year: number) => void;
  undated?: boolean;
  onSkip?: () => void;
}) {
  const years = finishYearOptions();
  const yearChoices = years.includes(year) ? years : [year, ...years].sort((a, b) => b - a);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <label className={`text-xs font-medium tracking-widest uppercase ${undated ? 'normal-case tracking-normal font-display italic text-muted' : 'text-muted'}`}>
          {undated ? 'Undated' : 'Finished'}
        </label>
        {onSkip && !undated ? (
          <button
            type="button"
            onClick={onSkip}
            className="text-xs font-medium text-muted hover:text-ink dark:hover:text-cream transition-colors"
          >
            Skip date
          </button>
        ) : null}
      </div>
      <div className="flex gap-2">
        <select
          aria-label="Finish month"
          value={month}
          onChange={(event) => onMonth(Number(event.target.value))}
          className={selectClass}
        >
          {MONTH_NAMES.map((name, index) => (
            <option key={name} value={index + 1}>
              {name}
            </option>
          ))}
        </select>
        <select
          aria-label="Finish year"
          value={year}
          onChange={(event) => onYear(Number(event.target.value))}
          className={selectClass}
        >
          {yearChoices.map((choice) => (
            <option key={choice} value={choice}>
              {choice}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
