import assert from 'node:assert/strict'
import { test } from 'node:test'
import { booksToGoodreadsCsv } from './csv-export.ts'
import {
  detectCsvSource,
  filterNewBooks,
  isCsvImportError,
  mapExclusiveShelf,
  parseImportDate,
  parseLibraryCsv,
} from './csv-import.ts'
import { parseCsv } from './csv.ts'
import { resolvedFinish } from './finish-date.ts'

const GOODREADS = `Book Id,Title,Author,Author l-f,ISBN,Number of Pages,Date Read,Date Added,Bookshelves,Exclusive Shelf,My Review
1,The Hobbit,J.R.R. Tolkien,"Tolkien, J.R.R.",="",310,2024/03/18,2023/01/02,,read,"Loved it, really"
2,Dune,Frank Herbert,"Herbert, Frank",="",412,,2023/06/01,,read,
3,Circe,Madeline Miller,"Miller, Madeline",="",393,,2024/02/01,currently-reading,currently-reading,
4,Project Hail Mary,Andy Weir,"Weir, Andy",="",476,,2024/04/01,to-read,to-read,
5,The Priory of the Orange Tree,Samantha Shannon,"Shannon, Samantha",="",848,,2022/08/01,,did-not-finish,
6,"A book, with a comma",N. K. Jemisin,"Jemisin, N. K.",="",400,2025/10/04,2025/09/01,,read,
`

const STORYGRAPH = `Title,Authors,ISBN/UID,Read Status,Date Added,Last Date Read,Dates Read
The Left Hand of Darkness,Ursula K. Le Guin,9780441478125,read,2022/11/26,2023/09/14,2023/08/27-2023/09/14
A Wizard of Earthsea,Ursula K. Le Guin,,currently reading,2024/01/03,,
Piranesi,Susanna Clarke,,to-read,2024/02/01,,
Normal People,Sally Rooney,,did-not-finish,2023/04/01,,
`

const LITERAL = `Title,Author,Status,Date Finished,Date Added
Tomorrow and Tomorrow and Tomorrow,Gabrielle Zevin,finished,2024-07-12,2024-01-02
The Midnight Library,Matt Haig,currently-reading,,2024-03-01
`

test('maps exclusive shelves including DNF variants', () => {
  assert.equal(mapExclusiveShelf('to-read'), 'want-to-read')
  assert.equal(mapExclusiveShelf('currently-reading'), 'reading')
  assert.equal(mapExclusiveShelf('currently reading'), 'reading')
  assert.equal(mapExclusiveShelf('read'), 'read')
  assert.equal(mapExclusiveShelf('did-not-finish'), 'dnf')
  assert.equal(mapExclusiveShelf('dnf'), 'dnf')
  assert.equal(mapExclusiveShelf('abandoned'), 'dnf')
  assert.equal(mapExclusiveShelf(''), null)
})

test('parses Goodreads slash dates and StoryGraph ranges', () => {
  assert.deepEqual(parseImportDate('2024/03/18'), { year: 2024, month: 3, day: 18 })
  assert.deepEqual(parseImportDate('2024-07-12'), { year: 2024, month: 7, day: 12 })
  assert.deepEqual(parseImportDate('2023/08/27-2023/09/14'), { year: 2023, month: 9, day: 14 })
  assert.equal(parseImportDate(''), null)
  assert.equal(parseImportDate(undefined), null)
})

test('imports a Goodreads CSV onto the four shelves with Undated when Date Read is empty', () => {
  const result = parseLibraryCsv(GOODREADS)
  assert.equal(isCsvImportError(result), false)
  if (isCsvImportError(result)) return

  assert.equal(result.source, 'goodreads')
  assert.equal(result.books.length, 6)
  assert.equal(result.counts.read, 3)
  assert.equal(result.counts.reading, 1)
  assert.equal(result.counts['want-to-read'], 1)
  assert.equal(result.counts.dnf, 1)
  assert.equal(result.dated, 2)
  assert.equal(result.undated, 1)

  const hobbit = result.books.find((book) => book.title === 'The Hobbit')
  assert.deepEqual(resolvedFinish(hobbit!), { month: 3, year: 2024 })
  assert.equal(hobbit?.finishDate, '2024-03-18')

  const dune = result.books.find((book) => book.title === 'Dune')
  assert.equal(dune?.status, 'read')
  assert.equal(resolvedFinish(dune!), null)
  assert.equal(dune?.finishMonth, null)
  assert.equal(dune?.finishYear, null)

  const comma = result.books.find((book) => book.title === 'A book, with a comma')
  assert.ok(comma)
  assert.deepEqual(resolvedFinish(comma!), { month: 10, year: 2025 })
})

test('imports StoryGraph when Read Status and Authors are close enough', () => {
  const result = parseLibraryCsv(STORYGRAPH)
  assert.equal(isCsvImportError(result), false)
  if (isCsvImportError(result)) return

  assert.equal(result.source, 'storygraph')
  assert.equal(result.counts.read, 1)
  assert.equal(result.counts.reading, 1)
  assert.equal(result.counts['want-to-read'], 1)
  assert.equal(result.counts.dnf, 1)

  const leftHand = result.books.find((book) => book.title.startsWith('The Left Hand'))
  assert.equal(leftHand?.author, 'Ursula K. Le Guin')
  assert.deepEqual(resolvedFinish(leftHand!), { month: 9, year: 2023 })
})

test('imports Literal-style status and Date Finished columns', () => {
  const result = parseLibraryCsv(LITERAL)
  assert.equal(isCsvImportError(result), false)
  if (isCsvImportError(result)) return

  assert.equal(result.source, 'literal')
  const tomorrow = result.books[0]
  assert.equal(tomorrow.status, 'read')
  assert.deepEqual(resolvedFinish(tomorrow), { month: 7, year: 2024 })
  assert.equal(result.books[1].status, 'reading')
})

test('rejects a file without Title or Exclusive Shelf', () => {
  const result = parseLibraryCsv('Foo,Bar\n1,2\n')
  assert.equal(isCsvImportError(result), true)
  if (!isCsvImportError(result)) return
  assert.equal(result.kind, 'missing-columns')
})

test('skips duplicate title and author already in the library', () => {
  const { added, skipped } = filterNewBooks(
    [
      { title: 'Dune', author: 'Frank Herbert' },
      { title: 'New Book', author: 'Someone' },
    ],
    [{ title: 'dune', author: 'frank herbert' }],
  )
  assert.equal(added.length, 1)
  assert.equal(added[0].title, 'New Book')
  assert.equal(skipped, 1)
})

test('round-trips Goodreads export columns for Exclusive Shelf and Date Read', () => {
  const csv = booksToGoodreadsCsv([
    {
      id: '1',
      title: 'The Hobbit',
      author: 'J.R.R. Tolkien',
      status: 'read',
      finishMonth: 3,
      finishYear: 2024,
      finishDate: '2024-03-18',
      createdAt: '2023-01-02T00:00:00.000Z',
    },
    {
      id: '2',
      title: 'Dune',
      author: 'Frank Herbert',
      status: 'read',
      finishMonth: null,
      finishYear: null,
      finishDate: null,
      createdAt: '2023-06-01T00:00:00.000Z',
    },
    {
      id: '3',
      title: 'Circe',
      author: 'Madeline Miller',
      status: 'reading',
      createdAt: '2024-02-01T00:00:00.000Z',
    },
  ])

  const result = parseLibraryCsv(csv)
  assert.equal(isCsvImportError(result), false)
  if (isCsvImportError(result)) return
  assert.equal(result.source, 'goodreads')
  assert.equal(result.books[0].status, 'read')
  assert.deepEqual(resolvedFinish(result.books[0]), { month: 3, year: 2024 })
  assert.equal(resolvedFinish(result.books[1]), null)
  assert.equal(result.books[2].status, 'reading')
})

test('parseCsv keeps commas inside quotes', () => {
  const rows = parseCsv('Title,Author\n"Hello, world",Someone\n')
  assert.deepEqual(rows[1], ['Hello, world', 'Someone'])
})

test('detects StoryGraph from Authors + Read Status headers', () => {
  assert.equal(detectCsvSource(['Title', 'Authors', 'Read Status']), 'storygraph')
  assert.equal(detectCsvSource(['Book Id', 'Title', 'Author', 'Exclusive Shelf']), 'goodreads')
})
