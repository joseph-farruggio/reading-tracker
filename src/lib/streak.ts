/** Inclusive window: today plus the previous 6 local calendar days. */
export const BACKFILL_WINDOW_DAYS = 7

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

export type ReadingDateError = 'invalid' | 'future' | 'too_old'

export function isIsoDate(value: string): boolean {
  const match = ISO_DATE.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

/** Local calendar date — never UTC, so evening in Chicago is not the next day. */
export function localIsoDate(now = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function utcIsoDate(now = new Date()): string {
  return now.toISOString().slice(0, 10)
}

export function shiftIsoDate(iso: string, days: number): string {
  const [year, month, day] = iso.split('-').map(Number)
  return localIsoDate(new Date(year, month - 1, day + days))
}

export function parseLocalIso(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function oldestLoggableDate(today: string): string {
  return shiftIsoDate(today, -(BACKFILL_WINDOW_DAYS - 1))
}

export function readingDateError(date: string, now = new Date()): ReadingDateError | null {
  if (!isIsoDate(date)) return 'invalid'
  const today = localIsoDate(now)
  if (date > today) return 'future'
  if (date < oldestLoggableDate(today)) return 'too_old'
  return null
}

/**
 * Server check with one-day timezone slack. Functions run in UTC; a reader in
 * Auckland can still be on UTC tomorrow, and a reader in Chicago can still be
 * on UTC yesterday.
 */
export function serverReadingDateError(date: string, now = new Date()): ReadingDateError | null {
  if (!isIsoDate(date)) return 'invalid'
  const utcToday = utcIsoDate(now)
  if (date > shiftIsoDate(utcToday, 1)) return 'future'
  if (date < shiftIsoDate(utcToday, -BACKFILL_WINDOW_DAYS)) return 'too_old'
  return null
}

export function readingDateErrorMessage(error: ReadingDateError): string {
  switch (error) {
    case 'invalid':
      return 'Pick a real date.'
    case 'future':
      return 'You can’t log a future day.'
    case 'too_old':
      return `You can only fill in the last ${BACKFILL_WINDOW_DAYS} days.`
  }
}

export function missedDatesInWindow(logged: Iterable<string>, now = new Date()): string[] {
  const dates = new Set(logged)
  const today = localIsoDate(now)
  const missed: string[] = []
  for (let offset = 1; offset < BACKFILL_WINDOW_DAYS; offset += 1) {
    const date = shiftIsoDate(today, -offset)
    if (!dates.has(date)) missed.push(date)
  }
  return missed
}

export type CalendarCell = {
  iso: string
  inMonth: boolean
}

export type MissedDayKind = 'outside' | 'today' | 'logged' | 'missed'

/** Sunday-start 6-week month grid, including adjacent-month days. */
export function monthGrid(year: number, monthIndex: number): CalendarCell[] {
  const startOffset = new Date(year, monthIndex, 1).getDay()
  const cells: CalendarCell[] = []
  for (let i = 0; i < 42; i += 1) {
    const date = new Date(year, monthIndex, 1 - startOffset + i)
    cells.push({
      iso: localIsoDate(date),
      inMonth: date.getMonth() === monthIndex,
    })
  }
  return cells
}

/** Months that overlap the 7-day backfill window, oldest first. */
export function windowMonths(now = new Date()): { year: number; monthIndex: number }[] {
  const today = parseLocalIso(localIsoDate(now))
  const oldest = parseLocalIso(oldestLoggableDate(localIsoDate(now)))
  const months: { year: number; monthIndex: number }[] = []
  let year = oldest.getFullYear()
  let monthIndex = oldest.getMonth()
  while (
    year < today.getFullYear() ||
    (year === today.getFullYear() && monthIndex <= today.getMonth())
  ) {
    months.push({ year, monthIndex })
    monthIndex += 1
    if (monthIndex > 11) {
      monthIndex = 0
      year += 1
    }
  }
  return months
}

export function missedDayKind(
  iso: string,
  logged: Iterable<string>,
  now = new Date(),
): MissedDayKind {
  if (!isIsoDate(iso)) return 'outside'
  const today = localIsoDate(now)
  if (iso > today || iso < oldestLoggableDate(today)) return 'outside'
  if (new Set(logged).has(iso)) return 'logged'
  if (iso === today) return 'today'
  return 'missed'
}

export function labelMissedDate(iso: string, now = new Date()): string {
  const today = localIsoDate(now)
  if (iso === shiftIsoDate(today, -1)) return 'Yesterday'
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(parseLocalIso(iso))
}

export function computeStreak(
  dates: Iterable<string>,
  now = new Date(),
): { current: number; best: number } {
  const unique = Array.from(new Set(dates)).filter(isIsoDate).sort()
  if (unique.length === 0) return { current: 0, best: 0 }

  let best = 1
  let run = 1
  for (let i = 1; i < unique.length; i += 1) {
    if (unique[i] === shiftIsoDate(unique[i - 1], 1)) {
      run += 1
      best = Math.max(best, run)
    } else {
      run = 1
    }
  }

  const today = localIsoDate(now)
  const yesterday = shiftIsoDate(today, -1)
  let current = 0
  if (unique.includes(today) || unique.includes(yesterday)) {
    let cursor = unique.includes(today) ? today : yesterday
    const logged = new Set(unique)
    while (logged.has(cursor)) {
      current += 1
      cursor = shiftIsoDate(cursor, -1)
    }
  }

  return { current, best }
}
