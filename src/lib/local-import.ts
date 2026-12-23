export const LOCAL_BOOKS_KEY = 'reading-tracker-books'
export const LOCAL_SESSIONS_KEY = 'reading-tracker-sessions'
export const LOCAL_MIGRATED_KEY = 'reading-tracker-migrated'

export function shouldImportLocalLibrary(
  remoteBookCount: number,
  remoteSessionCount: number,
  localBookCount: number,
  localSessionCount: number,
) {
  if (remoteBookCount > 0 || remoteSessionCount > 0) return false
  return localBookCount > 0 || localSessionCount > 0
}
