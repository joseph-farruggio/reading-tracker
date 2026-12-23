import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  BACKFILL_WINDOW_DAYS,
  computeStreak,
  labelMissedDate,
  localIsoDate,
  missedDatesInWindow,
  oldestLoggableDate,
  readingDateError,
  readingDateErrorMessage,
  serverReadingDateError,
  shiftIsoDate,
} from './streak.ts'

const eveningChicago = new Date(2026, 11, 22, 21, 0, 0)

test('local calendar date stays on Dec 22 at 9pm, not the next UTC day', () => {
  assert.equal(localIsoDate(eveningChicago), '2026-12-22')
})

test('backfill window is today plus six previous days', () => {
  assert.equal(BACKFILL_WINDOW_DAYS, 7)
  assert.equal(oldestLoggableDate('2026-12-22'), '2026-12-16')
})

test('rejects future dates and 2019, allows yesterday through six days back', () => {
  assert.equal(readingDateError('2026-12-22', eveningChicago), null)
  assert.equal(readingDateError('2026-12-21', eveningChicago), null)
  assert.equal(readingDateError('2026-12-16', eveningChicago), null)
  assert.equal(readingDateError('2026-12-15', eveningChicago), 'too_old')
  assert.equal(readingDateError('2019-01-01', eveningChicago), 'too_old')
  assert.equal(readingDateError('2026-12-23', eveningChicago), 'future')
  assert.equal(readingDateError('not-a-date', eveningChicago), 'invalid')
  assert.equal(readingDateError('2026-13-40', eveningChicago), 'invalid')
  assert.equal(
    readingDateErrorMessage('future'),
    'You can’t log a future day.',
  )
})

test('missed dates are recent gaps, newest first, never today or logged days', () => {
  const missed = missedDatesInWindow(['2026-12-22', '2026-12-20', '2026-12-16'], eveningChicago)
  assert.deepEqual(missed, ['2026-12-21', '2026-12-19', '2026-12-18', '2026-12-17'])
  assert.equal(labelMissedDate('2026-12-21', eveningChicago), 'Yesterday')
  assert.equal(labelMissedDate('2026-12-20', eveningChicago), 'Sun, Dec 20')
})

test('current streak holds through yesterday, then dies if both today and yesterday are empty', () => {
  const throughYesterday = ['2026-12-20', '2026-12-21']
  assert.deepEqual(computeStreak(throughYesterday, eveningChicago), { current: 2, best: 2 })

  const loggedToday = ['2026-12-20', '2026-12-21', '2026-12-22']
  assert.deepEqual(computeStreak(loggedToday, eveningChicago), { current: 3, best: 3 })

  const missedYesterday = ['2026-12-18', '2026-12-19', '2026-12-20', '2026-12-22']
  assert.deepEqual(computeStreak(missedYesterday, eveningChicago), { current: 1, best: 3 })

  const cold = ['2026-12-18', '2026-12-19']
  assert.deepEqual(computeStreak(cold, eveningChicago), { current: 0, best: 2 })
})

test('logging a missed yesterday reconnects consecutive days', () => {
  const broken = ['2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20', '2026-12-22']
  assert.equal(computeStreak(broken, eveningChicago).current, 1)

  const amended = [...broken, '2026-12-21']
  assert.deepEqual(computeStreak(amended, eveningChicago), { current: 7, best: 7 })
})

test('best streak is kept even when the current run is broken', () => {
  const dates = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-10']
  assert.deepEqual(computeStreak(dates, eveningChicago), { current: 0, best: 3 })
})

test('server allows one-day timezone slack, still blocks 2019 and far-future dates', () => {
  const utcMorning = new Date(Date.UTC(2026, 11, 22, 10, 0, 0))
  assert.equal(serverReadingDateError('2026-12-22', utcMorning), null)
  assert.equal(serverReadingDateError('2026-12-23', utcMorning), null)
  assert.equal(serverReadingDateError('2026-12-24', utcMorning), 'future')
  assert.equal(serverReadingDateError('2026-12-15', utcMorning), null)
  assert.equal(serverReadingDateError('2026-12-14', utcMorning), 'too_old')
  assert.equal(serverReadingDateError('2019-06-01', utcMorning), 'too_old')
})

test('shiftIsoDate crosses month boundaries', () => {
  assert.equal(shiftIsoDate('2026-12-01', -1), '2026-11-30')
  assert.equal(shiftIsoDate('2027-01-01', -1), '2026-12-31')
})
