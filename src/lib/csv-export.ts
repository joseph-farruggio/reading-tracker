import { resolvedFinish } from './finish-date.ts'
import type { Book, BookStatus } from './types.ts'

const EXCLUSIVE_SHELF: Record<BookStatus, string> = {
  'want-to-read': 'to-read',
  reading: 'currently-reading',
  read: 'read',
  dnf: 'did-not-finish',
}

function csvCell(value: string | number | undefined | null) {
  const text = value == null ? '' : String(value)
  if (/[",\r\n]/.test(text)) return `"${text.replaceAll('"', '""')}"`
  return text
}

function dateRead(book: Book) {
  const parsedDay = typeof book.finishDate === 'string' ? book.finishDate.match(/^(\d{4})-(\d{2})-(\d{2})/) : null
  if (parsedDay) return `${parsedDay[1]}/${parsedDay[2]}/${parsedDay[3]}`
  const resolved = resolvedFinish(book)
  if (!resolved) return ''
  return `${resolved.year}/${String(resolved.month).padStart(2, '0')}/01`
}

function dateAdded(book: Book) {
  const created = book.createdAt?.slice(0, 10)
  if (!created || !/^\d{4}-\d{2}-\d{2}$/.test(created)) return ''
  return created.replaceAll('-', '/')
}

const HEADER = [
  'Title',
  'Author',
  'Number of Pages',
  'Date Read',
  'Date Added',
  'Exclusive Shelf',
]

export function booksToGoodreadsCsv(books: Book[]) {
  const lines = [HEADER.map(csvCell).join(',')]
  for (const book of books) {
    lines.push(
      [
        csvCell(book.title),
        csvCell(book.author),
        csvCell(book.pageCount),
        csvCell(dateRead(book)),
        csvCell(dateAdded(book)),
        csvCell(EXCLUSIVE_SHELF[book.status]),
      ].join(','),
    )
  }
  return `${lines.join('\n')}\n`
}
