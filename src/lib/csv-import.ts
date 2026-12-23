import { columnIndex, normalizeHeader, parseCsv } from './csv.ts'
import { finishFieldsFromParsed, finishFieldsForSkip, isValidMonth, isValidYear, parseFinishDate } from './finish-date.ts'
import type { Book, BookStatus } from './types.ts'

export type CsvSource = 'goodreads' | 'storygraph' | 'literal' | 'unknown'

export type ImportedBook = Omit<Book, 'id' | 'createdAt'> & { id?: string; createdAt?: string }

export type CsvImportError =
  | { kind: 'empty' }
  | { kind: 'missing-columns'; missing: string[] }
  | { kind: 'no-books' }

export type CsvImportResult = {
  source: CsvSource
  books: ImportedBook[]
  skipped: number
  counts: Record<BookStatus, number>
  dated: number
  undated: number
}

const TITLE_ALIASES = ['title', 'book title']
const AUTHOR_ALIASES = ['author', 'authors']
const AUTHOR_LF_ALIASES = ['author l-f', 'author lf']
const SHELF_ALIASES = ['exclusive shelf', 'read status', 'status', 'shelf']
const DATE_READ_ALIASES = ['date read', 'last date read', 'date finished', 'finished date', 'finish date']
const DATES_READ_ALIASES = ['dates read']
const DATE_ADDED_ALIASES = ['date added', 'date started', 'started date']
const PAGES_ALIASES = ['number of pages', 'page count', 'pages']

export function detectCsvSource(headers: string[]): CsvSource {
  const names = new Set(headers.map(normalizeHeader))
  if (names.has('read status') || names.has('last date read') || names.has('dates read') || names.has('authors')) {
    return 'storygraph'
  }
  if (names.has('date finished') || (names.has('status') && !names.has('exclusive shelf'))) {
    return 'literal'
  }
  if (names.has('exclusive shelf')) return 'goodreads'
  return 'unknown'
}

export function mapExclusiveShelf(value: string | undefined): BookStatus | null {
  const shelf = normalizeShelf(value)

  if (isWant(shelf)) return 'want-to-read'
  if (isReading(shelf)) return 'reading'
  if (isDnf(shelf)) return 'dnf'
  if (isRead(shelf)) return 'read'
  if (!shelf) return null
  return 'read'
}

function normalizeShelf(value: string | undefined) {
  return (value || '')
    .trim()
    .toLowerCase()
    .replace(/[_/]+/g, ' ')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

function isWant(shelf: string) {
  return ['to-read', 'toread', 'want-to-read', 'want', 'tbr', 'wishlist'].includes(shelf)
}

function isReading(shelf: string) {
  return ['currently-reading', 'currentlyreading', 'reading', 'current'].includes(shelf)
}

function isRead(shelf: string) {
  return ['read', 'finished', 'completed'].includes(shelf)
}

function isDnf(shelf: string) {
  return (
    ['did-not-finish', 'didnotfinish', 'dnf', 'abandoned', 'dropped', 'did-not-finished'].includes(shelf) ||
    shelf.split(',').some((part) => ['dnf', 'did-not-finish', 'abandoned', 'dropped'].includes(part.trim()))
  )
}

export function parseImportDate(value: string | undefined): ReturnType<typeof parseFinishDate> {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed) return null

  const fromRange = lastRangeEnd(trimmed)
  const candidate = fromRange || trimmed.split(',')[0]?.trim() || trimmed

  const iso = parseFinishDate(candidate.replaceAll('/', '-'))
  if (iso) return iso

  const ymd = candidate.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})/)
  if (ymd) {
    const year = Number(ymd[1])
    const month = Number(ymd[2])
    const day = Number(ymd[3])
    if (isValidYear(year) && isValidMonth(month) && day >= 1 && day <= 31) {
      return { year, month, day }
    }
  }

  const numbered = candidate.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/)
  if (numbered) {
    const a = Number(numbered[1])
    const b = Number(numbered[2])
    const year = Number(numbered[3])
    if (!isValidYear(year)) return null
    if (a > 12 && isValidMonth(b)) return { year, month: b, day: a }
    if (b > 12 && isValidMonth(a)) return { year, month: a, day: b }
    if (isValidMonth(a)) return { year, month: a, day: b }
  }

  return null
}

function lastRangeEnd(value: string) {
  const ranges = value.split(',').map((part) => part.trim()).filter(Boolean)
  const last = ranges.at(-1)
  if (!last) return null
  const dates = [...last.matchAll(/(\d{4}[/-]\d{1,2}[/-]\d{1,2})/g)].map((match) => match[1])
  return dates.at(-1) ?? null
}

function cell(row: string[], index: number) {
  if (index < 0) return ''
  return (row[index] || '').trim()
}

function unescapeHtml(value: string) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
}

function authorFromLastFirst(value: string) {
  const [last, first] = value.split(',').map((part) => part.trim())
  if (first && last) return `${first} ${last}`
  return last || value
}

function parsePages(value: string) {
  if (!value) return undefined
  const n = Number(value.replace(/[^\d.]/g, ''))
  if (!Number.isFinite(n) || n <= 0) return undefined
  return Math.trunc(n)
}

function createdAtFromDate(value: string) {
  const parsed = parseImportDate(value)
  if (!parsed) return undefined
  const day = parsed.day ?? 1
  return new Date(parsed.year, parsed.month - 1, day).toISOString()
}

function newId(index: number) {
  return `imp-${Date.now().toString(36)}-${index}-${Math.random().toString(36).slice(2, 8)}`
}

export function parseLibraryCsv(text: string): CsvImportResult | CsvImportError {
  const rows = parseCsv(text)
  if (rows.length < 2) return { kind: 'empty' }

  const headers = rows[0]
  const titleIndex = columnIndex(headers, TITLE_ALIASES)
  const authorIndex = columnIndex(headers, AUTHOR_ALIASES)
  const authorLfIndex = columnIndex(headers, AUTHOR_LF_ALIASES)
  const shelfIndex = columnIndex(headers, SHELF_ALIASES)
  const dateReadIndex = columnIndex(headers, DATE_READ_ALIASES)
  const datesReadIndex = columnIndex(headers, DATES_READ_ALIASES)
  const dateAddedIndex = columnIndex(headers, DATE_ADDED_ALIASES)
  const pagesIndex = columnIndex(headers, PAGES_ALIASES)

  const missing: string[] = []
  if (titleIndex < 0) missing.push('Title')
  if (authorIndex < 0 && authorLfIndex < 0) missing.push('Author')
  if (shelfIndex < 0) missing.push('Exclusive Shelf')
  if (missing.length) return { kind: 'missing-columns', missing }

  const source = detectCsvSource(headers)
  const books: ImportedBook[] = []
  let skipped = 0
  const counts: Record<BookStatus, number> = {
    'want-to-read': 0,
    reading: 0,
    read: 0,
    dnf: 0,
  }
  let dated = 0
  let undated = 0

  for (let i = 1; i < rows.length; i += 1) {
    const row = rows[i]
    const title = unescapeHtml(cell(row, titleIndex))
    const authorRaw = cell(row, authorIndex) || authorFromLastFirst(cell(row, authorLfIndex))
    const author = unescapeHtml(authorRaw)
    if (!title || !author) {
      skipped += 1
      continue
    }

    const status = mapExclusiveShelf(cell(row, shelfIndex))
    if (!status) {
      skipped += 1
      continue
    }

    const dateRead =
      parseImportDate(cell(row, dateReadIndex)) || parseImportDate(cell(row, datesReadIndex))
    const finished = status === 'read' || status === 'dnf'
    const finish = finished
      ? dateRead
        ? finishFieldsFromParsed(dateRead)
        : finishFieldsForSkip()
      : finishFieldsForSkip()

    if (status === 'read') {
      if (dateRead) dated += 1
      else undated += 1
    }

    counts[status] += 1
    books.push({
      id: newId(i),
      title,
      author,
      status,
      pageCount: parsePages(cell(row, pagesIndex)),
      ...finish,
      createdAt: createdAtFromDate(cell(row, dateAddedIndex)),
    })
  }

  if (books.length === 0) return { kind: 'no-books' }

  return { source, books, skipped, counts, dated, undated }
}

export function isCsvImportError(value: CsvImportResult | CsvImportError): value is CsvImportError {
  return 'kind' in value
}

export function bookKey(title: string, author: string) {
  return `${title.trim().toLowerCase()}|${author.trim().toLowerCase()}`
}

export function filterNewBooks<T extends { title: string; author: string }>(
  incoming: T[],
  existing: Array<{ title: string; author: string }>,
) {
  const seen = new Set(existing.map((book) => bookKey(book.title, book.author)))
  const added: T[] = []
  let skipped = 0
  for (const book of incoming) {
    const key = bookKey(book.title, book.author)
    if (seen.has(key)) {
      skipped += 1
      continue
    }
    seen.add(key)
    added.push(book)
  }
  return { added, skipped }
}
