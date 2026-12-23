import { getDemoLibraries } from './seed';
import { Person, PersonLibrary } from './types';

const LAST_HOUSE_KEY = 'reading-tracker-last-house';

/**
 * People you can visit. Today this is seeded demo friends.
 * Later: load mutual follows from the backend; keep Person + PersonLibrary.
 */
export function getPeople(): Person[] {
  return getDemoLibraries().map((library) => library.person);
}

export function getPersonLibrary(id: string): PersonLibrary | undefined {
  return getDemoLibraries().find((library) => library.person.id === id);
}

export function getDefaultPersonId(): string {
  const people = getPeople();
  return people[0]?.id ?? 'maya';
}

export function rememberLastHouse(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(LAST_HOUSE_KEY, id);
  } catch {
    // ignore quota / private mode
  }
}

export function getLastHouseId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return sessionStorage.getItem(LAST_HOUSE_KEY);
  } catch {
    return null;
  }
}
