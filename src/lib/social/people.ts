import { fetchPeople as fetchRemotePeople, fetchPersonLibrary as fetchRemoteLibrary } from '@/lib/remote';
import { Person, PersonLibrary } from './types';

const LAST_PERSON_KEY = 'reading-tracker-last-person';

export async function getPeople(): Promise<Person[]> {
  try {
    return await fetchRemotePeople();
  } catch {
    return [];
  }
}

export async function getPersonLibrary(id: string): Promise<PersonLibrary | undefined> {
  try {
    return await fetchRemoteLibrary(id);
  } catch {
    return undefined;
  }
}

export function rememberLastPerson(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(LAST_PERSON_KEY, id);
  } catch {
    // ignore quota / private mode
  }
}

export function getLastPersonId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return sessionStorage.getItem(LAST_PERSON_KEY);
  } catch {
    return null;
  }
}
