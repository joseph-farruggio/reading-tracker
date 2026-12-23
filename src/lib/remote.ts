import { Book, ReadingSession, User } from './types'
import { Person, PersonLibrary, SocialBook } from './social/types'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    credentials: 'include',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  })
  const data = (await response.json().catch(() => ({}))) as T & { error?: string }
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`)
  }
  return data
}

export async function fetchBooks() {
  const data = await request<{ books: Book[] }>('/api/books')
  return data.books
}

export async function saveRemoteBook(book: Book) {
  try {
    const patched = await request<{ book: Book }>(`/api/books/${book.id}`, {
      method: 'PATCH',
      body: JSON.stringify(book),
    })
    return patched.book
  } catch {
    const created = await request<{ book: Book }>('/api/books', {
      method: 'POST',
      body: JSON.stringify(book),
    })
    return created.book
  }
}

export async function deleteRemoteBook(id: string) {
  await request<{ ok: boolean }>(`/api/books/${id}`, { method: 'DELETE' })
}

export async function fetchSessions() {
  const data = await request<{ sessions: ReadingSession[] }>('/api/sessions')
  return data.sessions
}

export async function createRemoteSession(session: ReadingSession) {
  const data = await request<{ session: ReadingSession }>('/api/sessions', {
    method: 'POST',
    body: JSON.stringify(session),
  })
  return data.session
}

export async function fetchPeople() {
  const data = await request<{
    people: Array<User & { watching?: boolean; username?: string }>
  }>('/api/people')
  return data.people.map((person): Person => ({
    id: person.id,
    name: person.name,
    initial: person.name.slice(0, 1).toUpperCase(),
    avatarUrl: person.avatar,
    watching: person.watching,
  }))
}

export async function fetchPersonLibrary(id: string): Promise<PersonLibrary> {
  const data = await request<{
    person: Person
    books: Array<Book & { lastLoggedAt?: string }>
  }>(`/api/people/${id}`)
  return {
    person: data.person,
    books: data.books.map((book): SocialBook => ({
      id: book.id,
      title: book.title,
      author: book.author,
      coverUrl: book.coverUrl,
      genre: book.genre,
      status: book.status === 'reading' || book.status === 'read' || book.status === 'dnf' ? book.status : 'read',
      startDate: book.startDate,
      finishDate: book.finishDate,
      finishMonth: book.finishMonth,
      finishYear: book.finishYear,
      lastLoggedAt: book.lastLoggedAt,
      reaction: book.reaction,
    })),
  }
}

export async function createInvite() {
  return request<{ token: string; url: string }>('/api/follows/invite', { method: 'POST' })
}

export async function acceptInvite(token: string) {
  return request<{ ok: boolean; id: string }>('/api/follows/accept', {
    method: 'POST',
    body: JSON.stringify({ token }),
  })
}

export async function followByQuery(query: { email?: string; username?: string }) {
  return request<{ ok: boolean; id: string }>('/api/follows', {
    method: 'POST',
    body: JSON.stringify(query),
  })
}

export async function unfollowPerson(id: string) {
  await request<{ ok: boolean }>(`/api/follows/${id}`, { method: 'DELETE' })
}

export async function importLocalLibrary(books: Book[], sessions: ReadingSession[]) {
  return request<{ imported: boolean; reason?: string }>('/api/library/import', {
    method: 'POST',
    body: JSON.stringify({ books, sessions }),
  })
}

export async function appendRemoteBooks(books: Book[]) {
  return request<{ books: Book[]; added: number; skipped: number }>('/api/library/append', {
    method: 'POST',
    body: JSON.stringify({ books }),
  })
}
