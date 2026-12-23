import { getUser } from '@netlify/identity'
import { getDatabase } from '@netlify/database'
import type { User as IdentityUser } from '@netlify/identity'
import { hydrateFinish } from '../../src/lib/finish-date'
import type { Book, BookStatus, ReadingSession, TrackingMode, User } from '../../src/lib/types'

export type Db = ReturnType<typeof getDatabase>

export function json(data: unknown, status = 200) {
  return Response.json(data, { status })
}

export function error(message: string, status = 400) {
  return json({ error: message }, status)
}

export async function requireUser() {
  const identityUser = await getUser()
  if (!identityUser) return { identityUser: null, db: null as Db | null, response: error('Unauthorized', 401) }
  const db = getDatabase()
  await ensureAppUser(db, identityUser)
  return { identityUser, db, response: null }
}

function displayName(user: IdentityUser) {
  return user.name || user.email?.split('@')[0] || 'Reader'
}

function usernameFromEmail(email?: string) {
  const base = (email?.split('@')[0] || 'reader')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 24)
  return base || 'reader'
}

export async function ensureAppUser(db: Db, identityUser: IdentityUser) {
  const email = identityUser.email
  if (!email) return

  const existing = await db.sql<{ id: string }>`SELECT id FROM users WHERE id = ${identityUser.id} LIMIT 1`
  if (existing[0]) {
    await db.sql`
      UPDATE users
      SET email = ${email},
          name = ${displayName(identityUser)},
          avatar_url = ${identityUser.pictureUrl ?? null}
      WHERE id = ${identityUser.id}
    `
    return
  }

  let username = usernameFromEmail(email)
  const taken = await db.sql<{ id: string }>`SELECT id FROM users WHERE username = ${username} LIMIT 1`
  if (taken[0]) username = `${username}${identityUser.id.slice(0, 6)}`

  await db.sql`
    INSERT INTO users (id, email, name, avatar_url, username)
    VALUES (
      ${identityUser.id},
      ${email},
      ${displayName(identityUser)},
      ${identityUser.pictureUrl ?? null},
      ${username}
    )
  `
}

type BookRow = {
  id: string
  title: string
  author: string
  cover_url: string | null
  status: string
  tracking_mode: string | null
  page_count: number | null
  current_page: number | null
  chapter_count: number | null
  current_chapter: number | null
  start_date: string | null
  finish_date: string | null
  finish_month: number | null
  finish_year: number | null
  genre: string | null
  reaction: string | null
  is_private: boolean | null
  created_at: string | Date
  last_logged_at?: string | Date | null
}

type SessionRow = {
  id: string
  book_id: string | null
  date: string
  pages_read: number | null
  chapters_read: number | null
  duration_minutes: number | null
}

type UserRow = {
  id: string
  email: string
  name: string
  avatar_url: string | null
  username: string | null
}

export function mapUser(row: UserRow): User & { username?: string } {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    avatar: row.avatar_url ?? undefined,
    username: row.username ?? undefined,
  }
}

export function mapBook(row: BookRow): Book {
  return hydrateFinish({
    id: row.id,
    title: row.title,
    author: row.author,
    coverUrl: row.cover_url ?? undefined,
    status: row.status as BookStatus,
    trackingMode: (row.tracking_mode as TrackingMode | null) ?? undefined,
    pageCount: row.page_count ?? undefined,
    currentPage: row.current_page ?? undefined,
    chapterCount: row.chapter_count ?? undefined,
    currentChapter: row.current_chapter ?? undefined,
    startDate: row.start_date ?? undefined,
    finishDate: row.finish_date ?? undefined,
    finishMonth: row.finish_month,
    finishYear: row.finish_year,
    genre: row.genre ?? undefined,
    reaction: row.reaction ?? undefined,
    isPrivate: row.is_private ?? false,
    createdAt: iso(row.created_at),
  })
}

export function mapSession(row: SessionRow): ReadingSession {
  return {
    id: row.id,
    bookId: row.book_id ?? undefined,
    date: row.date,
    pagesRead: row.pages_read ?? undefined,
    chaptersRead: row.chapters_read ?? undefined,
    durationMinutes: row.duration_minutes ?? undefined,
  }
}

function iso(value: string | Date) {
  return value instanceof Date ? value.toISOString() : value
}

export function toIso(value: string | Date | null | undefined) {
  if (!value) return undefined
  return iso(value)
}
