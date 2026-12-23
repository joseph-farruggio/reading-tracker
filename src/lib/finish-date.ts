export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

export const UNDATED_KEY = 'undated'
export const UNDATED_LABEL = 'Undated'

export type Finishable = {
  id: string
  createdAt?: string
  finishDate?: string | null
  finishMonth?: number | null
  finishYear?: number | null
}

export type ResolvedFinish = {
  month: number
  year: number
}

export type FinishGroup<T extends Finishable> = {
  key: string
  label: string
  books: T[]
}

export function isValidMonth(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 12
}

export function isValidYear(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1900 && value <= 2200
}

/** Local month/year — never UTC, so evening in Chicago is not the next day. */
export function currentFinishMonthYear(now = new Date()): ResolvedFinish {
  return { month: now.getMonth() + 1, year: now.getFullYear() }
}

export function finishYearOptions(now = new Date()): number[] {
  const current = now.getFullYear()
  const years: number[] = []
  for (let year = current + 1; year >= current - 40; year -= 1) years.push(year)
  return years
}

export function parseFinishDate(value?: string | null): (ResolvedFinish & { day?: number }) | null {
  if (typeof value !== 'string') return null
  const match = value.trim().match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = match[3] ? Number(match[3]) : undefined
  if (!isValidYear(year) || !isValidMonth(month)) return null
  if (day != null && (day < 1 || day > 31)) return null
  return day != null ? { year, month, day } : { year, month }
}

/**
 * Month/year the book should sit under.
 * Skip is null month/year and no finishDate — never invent January.
 * Legacy rows still inherit month/year from finishDate.
 */
export function resolvedFinish(book: Finishable): ResolvedFinish | null {
  if (isValidMonth(book.finishMonth) && isValidYear(book.finishYear)) {
    return { month: book.finishMonth, year: book.finishYear }
  }
  const parsed = parseFinishDate(book.finishDate)
  if (!parsed) return null
  return { month: parsed.month, year: parsed.year }
}

export function hydrateFinish<T extends Finishable>(book: T): T {
  if (isValidMonth(book.finishMonth) && isValidYear(book.finishYear)) return book
  const parsed = parseFinishDate(book.finishDate)
  if (!parsed) return book
  return { ...book, finishMonth: parsed.month, finishYear: parsed.year }
}

export function formatMonthYear(month: number, year: number): string {
  const name = MONTH_NAMES[month - 1]
  if (!name) return String(year)
  return `${name} ${year}`
}

export function finishGroupKey(resolved: ResolvedFinish): string {
  return `${resolved.year}-${String(resolved.month).padStart(2, '0')}`
}

export function compareFinishNewestFirst(a: Finishable, b: Finishable): number {
  const resolvedA = resolvedFinish(a)
  const resolvedB = resolvedFinish(b)
  if (!resolvedA && !resolvedB) {
    return (b.createdAt || b.id).localeCompare(a.createdAt || a.id)
  }
  if (!resolvedA) return 1
  if (!resolvedB) return -1
  if (resolvedA.year !== resolvedB.year) return resolvedB.year - resolvedA.year
  if (resolvedA.month !== resolvedB.month) return resolvedB.month - resolvedA.month
  return (b.createdAt || b.id).localeCompare(a.createdAt || a.id)
}

/** Newest month first. Skip-dated books are Undated at the bottom, never the current month. */
export function groupByFinishMonth<T extends Finishable>(books: T[]): FinishGroup<T>[] {
  const dated = new Map<string, T[]>()
  const undated: T[] = []

  for (const book of [...books].sort(compareFinishNewestFirst)) {
    const resolved = resolvedFinish(book)
    if (!resolved) {
      undated.push(book)
      continue
    }
    const key = finishGroupKey(resolved)
    const list = dated.get(key)
    if (list) list.push(book)
    else dated.set(key, [book])
  }

  const groups: FinishGroup<T>[] = [...dated.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([key, grouped]) => {
      const [year, month] = key.split('-').map(Number)
      return { key, label: formatMonthYear(month, year), books: grouped }
    })

  if (undated.length > 0) {
    groups.push({ key: UNDATED_KEY, label: UNDATED_LABEL, books: undated })
  }

  return groups
}

export function finishFieldsForMonthYear(month: number, year: number) {
  return {
    finishMonth: month,
    finishYear: year,
    finishDate: null as null,
  }
}

export function finishFieldsFromParsed(parsed: ResolvedFinish & { day?: number }) {
  return {
    finishMonth: parsed.month,
    finishYear: parsed.year,
    finishDate:
      parsed.day != null
        ? `${parsed.year}-${String(parsed.month).padStart(2, '0')}-${String(parsed.day).padStart(2, '0')}`
        : null,
  }
}

export function finishFieldsForSkip() {
  return {
    finishMonth: null,
    finishYear: null,
    finishDate: null as null,
  }
}

export function finishFieldsCleared() {
  return finishFieldsForSkip()
}

/** Recently finished when a real day is within the window, or the month overlaps that window. Skip is never recent. */
export function isRecentlyFinished(
  book: Finishable,
  now = new Date(),
  withinDays = 28,
): boolean {
  const resolved = resolvedFinish(book)
  if (!resolved) return false

  const parsed = parseFinishDate(book.finishDate)
  if (parsed?.day != null) {
    const finished = new Date(parsed.year, parsed.month - 1, parsed.day)
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const days = Math.round((today.getTime() - finished.getTime()) / 86400000)
    return days >= 0 && days <= withinDays
  }

  const monthStart = new Date(resolved.year, resolved.month - 1, 1)
  const monthEnd = new Date(resolved.year, resolved.month, 0)
  const windowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - withinDays)
  const windowEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return monthEnd >= windowStart && monthStart <= windowEnd
}
