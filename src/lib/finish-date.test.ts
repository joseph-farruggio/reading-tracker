import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  compareFinishNewestFirst,
  currentFinishMonthYear,
  groupByFinishMonth,
  hydrateFinish,
  isRecentlyFinished,
  resolvedFinish,
  UNDATED_KEY,
} from './finish-date.ts'

test('current month/year uses local date, not UTC', () => {
  const now = new Date(2026, 11, 22, 21, 0, 0)
  assert.deepEqual(currentFinishMonthYear(now), { month: 12, year: 2026 })
})

test('skip with null month/year and no finishDate is undated, never January', () => {
  const book = {
    id: 'skip',
    finishMonth: null,
    finishYear: null,
    finishDate: null,
  }
  assert.equal(resolvedFinish(book), null)
  assert.deepEqual(hydrateFinish(book), book)
})

test('legacy finishDate hydrates month/year when fields are missing', () => {
  const book = { id: 'legacy', finishDate: '2025-03-18' }
  assert.deepEqual(resolvedFinish(book), { month: 3, year: 2025 })
  assert.deepEqual(hydrateFinish(book), { ...book, finishMonth: 3, finishYear: 2025 })
})

test('groups newest month first and puts skip-dated books in Undated last', () => {
  const now = currentFinishMonthYear(new Date(2026, 11, 22))
  const books = [
    { id: 'skip-a', finishMonth: null, finishYear: null, createdAt: '2026-12-22' },
    { id: 'dec', finishMonth: now.month, finishYear: now.year, createdAt: '2026-12-20' },
    { id: 'legacy-jan', finishDate: '2026-01-15', createdAt: '2026-01-16' },
    { id: 'nov', finishMonth: 11, finishYear: 2026, createdAt: '2026-11-02' },
    { id: 'skip-b', finishMonth: null, finishYear: null, createdAt: '2026-12-01' },
  ]

  const groups = groupByFinishMonth(books)
  assert.deepEqual(groups.map((group) => group.key), [
    '2026-12',
    '2026-11',
    '2026-01',
    UNDATED_KEY,
  ])
  assert.deepEqual(groups[0].books.map((book) => book.id), ['dec'])
  assert.equal(groups[0].label, 'December 2026')
  assert.deepEqual(groups.at(-1)?.books.map((book) => book.id), ['skip-a', 'skip-b'])
  assert.equal(groups.at(-1)?.label, 'Undated')
})

test('undated books sort after dated books and never win a current-month comparison', () => {
  const dated = { id: 'dated', finishMonth: 12, finishYear: 2026 }
  const skip = { id: 'skip', finishMonth: null, finishYear: null }
  assert.ok(compareFinishNewestFirst(dated, skip) < 0)
  assert.ok(compareFinishNewestFirst(skip, dated) > 0)
})

test('skip-dated books are not recently finished', () => {
  const now = new Date(2026, 11, 22)
  assert.equal(
    isRecentlyFinished({ id: 'skip', finishMonth: null, finishYear: null }, now),
    false,
  )
  assert.equal(
    isRecentlyFinished({ id: 'dec', finishMonth: 12, finishYear: 2026 }, now),
    true,
  )
})
