import assert from 'node:assert/strict'
import { test } from 'node:test'
import { shouldImportLocalLibrary } from './local-import.ts'

test('imports only when the remote library is empty and local data exists', () => {
  assert.equal(shouldImportLocalLibrary(0, 0, 2, 1), true)
  assert.equal(shouldImportLocalLibrary(0, 0, 1, 0), true)
  assert.equal(shouldImportLocalLibrary(0, 0, 0, 3), true)
})

test('does not import when the account already has books or sessions', () => {
  assert.equal(shouldImportLocalLibrary(4, 0, 2, 1), false)
  assert.equal(shouldImportLocalLibrary(0, 1, 2, 0), false)
  assert.equal(shouldImportLocalLibrary(1, 1, 0, 0), false)
})

test('does not import an empty local dump', () => {
  assert.equal(shouldImportLocalLibrary(0, 0, 0, 0), false)
})
