import type { Config } from '@netlify/functions'
import { error, json, mapBook, mapSession, mapUser, requireUser, toIso } from './_shared'
import type { Book, ReadingSession } from '../../src/lib/types'

export default async (req: Request) => {
  const url = new URL(req.url)
  const path = url.pathname.replace(/\/$/, '') || '/'

  try {
    if (path === '/api/me' && req.method === 'GET') return handleMe(req)
    if (path === '/api/me' && req.method === 'POST') return handleMe(req)
    if (path === '/api/books' && req.method === 'GET') return handleListBooks()
    if (path === '/api/books' && req.method === 'POST') return handleSaveBook(req)
    if (path.startsWith('/api/books/') && req.method === 'PATCH') return handleSaveBook(req, path.slice('/api/books/'.length))
    if (path.startsWith('/api/books/') && req.method === 'DELETE') return handleDeleteBook(path.slice('/api/books/'.length))
    if (path === '/api/sessions' && req.method === 'GET') return handleListSessions()
    if (path === '/api/sessions' && req.method === 'POST') return handleCreateSession(req)
    if (path === '/api/people' && req.method === 'GET') return handlePeople()
    if (path.startsWith('/api/people/') && req.method === 'GET') return handlePerson(path.slice('/api/people/'.length))
    if (path === '/api/follows' && req.method === 'POST') return handleFollow(req)
    if (path === '/api/follows/invite' && req.method === 'POST') return handleInvite(req)
    if (path === '/api/follows/accept' && req.method === 'POST') return handleAccept(req)
    if (path.startsWith('/api/follows/') && req.method === 'DELETE') return handleUnfollow(path.slice('/api/follows/'.length))
    return error('Not found', 404)
  } catch (err) {
    console.error(err)
    return error('Server error', 500)
  }
}

export const config: Config = {
  path: [
    '/api/me',
    '/api/books',
    '/api/books/:id',
    '/api/sessions',
    '/api/people',
    '/api/people/:id',
    '/api/follows',
    '/api/follows/invite',
    '/api/follows/accept',
    '/api/follows/:id',
  ],
}

async function handleMe(_req: Request) {
  const { identityUser, db, response } = await requireUser()
  if (response || !identityUser || !db) return response!

  const rows = await db.sql<{
    id: string
    email: string
    name: string
    avatar_url: string | null
    username: string | null
  }>`SELECT id, email, name, avatar_url, username FROM users WHERE id = ${identityUser.id} LIMIT 1`

  return json({ user: rows[0] ? mapUser(rows[0]) : null })
}

async function handleListBooks() {
  const { identityUser, db, response } = await requireUser()
  if (response || !identityUser || !db) return response!

  const rows = await db.sql<Parameters<typeof mapBook>[0]>`
    SELECT * FROM books WHERE user_id = ${identityUser.id} ORDER BY created_at DESC
  `
  return json({ books: rows.map(mapBook) })
}

async function handleSaveBook(req: Request, idFromPath?: string) {
  const { identityUser, db, response } = await requireUser()
  if (response || !identityUser || !db) return response!

  const body = (await req.json()) as Partial<Book>
  const id = idFromPath || body.id
  if (!id || !body.title?.trim() || !body.author?.trim() || !body.status) {
    return error('title, author, and status are required')
  }

  const existing = await db.sql<{ id: string }>`
    SELECT id FROM books WHERE id = ${id} AND user_id = ${identityUser.id} LIMIT 1
  `

  if (existing[0]) {
    await db.sql`
      UPDATE books SET
        title = ${body.title.trim()},
        author = ${body.author.trim()},
        cover_url = ${body.coverUrl ?? null},
        status = ${body.status},
        tracking_mode = ${body.trackingMode ?? null},
        page_count = ${body.pageCount ?? null},
        current_page = ${body.currentPage ?? null},
        chapter_count = ${body.chapterCount ?? null},
        current_chapter = ${body.currentChapter ?? null},
        start_date = ${body.startDate ?? null},
        finish_date = ${body.finishDate ?? null},
        genre = ${body.genre ?? null},
        reaction = ${body.reaction ?? null},
        is_private = ${body.isPrivate ?? false},
        updated_at = NOW()
      WHERE id = ${id} AND user_id = ${identityUser.id}
    `
  } else {
    await db.sql`
      INSERT INTO books (
        id, user_id, title, author, cover_url, status, tracking_mode,
        page_count, current_page, chapter_count, current_chapter,
        start_date, finish_date, genre, reaction, is_private
      ) VALUES (
        ${id},
        ${identityUser.id},
        ${body.title.trim()},
        ${body.author.trim()},
        ${body.coverUrl ?? null},
        ${body.status},
        ${body.trackingMode ?? null},
        ${body.pageCount ?? null},
        ${body.currentPage ?? null},
        ${body.chapterCount ?? null},
        ${body.currentChapter ?? null},
        ${body.startDate ?? null},
        ${body.finishDate ?? null},
        ${body.genre ?? null},
        ${body.reaction ?? null},
        ${body.isPrivate ?? false}
      )
    `
  }

  const rows = await db.sql<Parameters<typeof mapBook>[0]>`
    SELECT * FROM books WHERE id = ${id} AND user_id = ${identityUser.id} LIMIT 1
  `
  return json({ book: mapBook(rows[0]) }, existing[0] ? 200 : 201)
}

async function handleDeleteBook(id: string) {
  const { identityUser, db, response } = await requireUser()
  if (response || !identityUser || !db) return response!
  await db.sql`DELETE FROM books WHERE id = ${id} AND user_id = ${identityUser.id}`
  return json({ ok: true })
}

async function handleListSessions() {
  const { identityUser, db, response } = await requireUser()
  if (response || !identityUser || !db) return response!
  const rows = await db.sql<Parameters<typeof mapSession>[0]>`
    SELECT id, book_id, date, pages_read, chapters_read, duration_minutes
    FROM reading_sessions
    WHERE user_id = ${identityUser.id}
    ORDER BY date DESC, created_at DESC
  `
  return json({ sessions: rows.map(mapSession) })
}

async function handleCreateSession(req: Request) {
  const { identityUser, db, response } = await requireUser()
  if (response || !identityUser || !db) return response!
  const body = (await req.json()) as Partial<ReadingSession>
  if (!body.date) return error('date is required')
  const id = body.id || crypto.randomUUID()

  await db.sql`
    INSERT INTO reading_sessions (id, user_id, book_id, date, pages_read, chapters_read, duration_minutes)
    VALUES (
      ${id},
      ${identityUser.id},
      ${body.bookId ?? null},
      ${body.date},
      ${body.pagesRead ?? null},
      ${body.chaptersRead ?? null},
      ${body.durationMinutes ?? null}
    )
  `
  return json({
    session: {
      id,
      bookId: body.bookId,
      date: body.date,
      pagesRead: body.pagesRead,
      chaptersRead: body.chaptersRead,
      durationMinutes: body.durationMinutes,
    } satisfies ReadingSession,
  }, 201)
}

async function handlePeople() {
  const { identityUser, db, response } = await requireUser()
  if (response || !identityUser || !db) return response!

  const rows = await db.sql<{
    id: string
    email: string
    name: string
    avatar_url: string | null
    username: string | null
    they_follow_back: boolean
  }>`
    SELECT
      u.id, u.email, u.name, u.avatar_url, u.username,
      EXISTS (
        SELECT 1 FROM follows back
        WHERE back.follower_id = u.id AND back.followee_id = ${identityUser.id}
      ) AS they_follow_back
    FROM follows f
    JOIN users u ON u.id = f.followee_id
    WHERE f.follower_id = ${identityUser.id}
    ORDER BY u.name ASC
  `

  return json({
    people: rows.map((row) => ({
      ...mapUser(row),
      watching: !row.they_follow_back,
    })),
  })
}

async function handlePerson(id: string) {
  const { identityUser, db, response } = await requireUser()
  if (response || !identityUser || !db) return response!

  const allowed = await db.sql<{ follower_id: string }>`
    SELECT follower_id FROM follows
    WHERE follower_id = ${identityUser.id} AND followee_id = ${id}
    LIMIT 1
  `
  if (!allowed[0]) return error('Not in your people', 404)

  const people = await db.sql<{
    id: string
    email: string
    name: string
    avatar_url: string | null
    username: string | null
  }>`SELECT id, email, name, avatar_url, username FROM users WHERE id = ${id} LIMIT 1`
  if (!people[0]) return error('Not found', 404)

  const books = await db.sql<Parameters<typeof mapBook>[0] & { last_logged_at: string | Date | null }>`
    SELECT
      b.*,
      (
        SELECT MAX(s.created_at)
        FROM reading_sessions s
        WHERE s.book_id = b.id
      ) AS last_logged_at
    FROM books b
    WHERE b.user_id = ${id} AND b.is_private = false
    ORDER BY b.created_at DESC
  `

  return json({
    person: {
      ...mapUser(people[0]),
      initial: people[0].name.slice(0, 1).toUpperCase(),
    },
    books: books.map((row) => ({
      ...mapBook(row),
      lastLoggedAt: toIso(row.last_logged_at),
    })),
  })
}

async function handleFollow(req: Request) {
  const { identityUser, db, response } = await requireUser()
  if (response || !identityUser || !db) return response!
  const body = (await req.json()) as { email?: string; username?: string }
  const email = body.email?.trim().toLowerCase()
  const username = body.username?.trim().toLowerCase()
  if (!email && !username) return error('email or username is required')

  const matches = email
    ? await db.sql<{ id: string }>`SELECT id FROM users WHERE lower(email) = ${email} LIMIT 1`
    : await db.sql<{ id: string }>`SELECT id FROM users WHERE lower(username) = ${username!} LIMIT 1`

  if (!matches[0]) return error('No reader found. Send them an invite instead.', 404)
  if (matches[0].id === identityUser.id) return error('You already have you')

  await db.sql`
    INSERT INTO follows (follower_id, followee_id)
    VALUES (${identityUser.id}, ${matches[0].id})
    ON CONFLICT DO NOTHING
  `
  return json({ ok: true, id: matches[0].id }, 201)
}

async function handleInvite(req: Request) {
  const { identityUser, db, response } = await requireUser()
  if (response || !identityUser || !db) return response!
  const token = crypto.randomUUID().replace(/-/g, '')
  await db.sql`
    INSERT INTO follow_invites (token, inviter_id)
    VALUES (${token}, ${identityUser.id})
  `
  const origin = new URL(req.url).origin
  return json({ token, url: `${origin}/people?invite=${token}` }, 201)
}

async function handleAccept(req: Request) {
  const { identityUser, db, response } = await requireUser()
  if (response || !identityUser || !db) return response!
  const body = (await req.json()) as { token?: string }
  const token = body.token?.trim()
  if (!token) return error('token is required')

  const invites = await db.sql<{ inviter_id: string; accepted_by: string | null }>`
    SELECT inviter_id, accepted_by FROM follow_invites WHERE token = ${token} LIMIT 1
  `
  if (!invites[0]) return error('Invite not found', 404)
  if (invites[0].inviter_id === identityUser.id) return error('That invite is yours')

  const inviterId = invites[0].inviter_id
  await db.sql`
    INSERT INTO follows (follower_id, followee_id)
    VALUES (${identityUser.id}, ${inviterId})
    ON CONFLICT DO NOTHING
  `
  await db.sql`
    INSERT INTO follows (follower_id, followee_id)
    VALUES (${inviterId}, ${identityUser.id})
    ON CONFLICT DO NOTHING
  `
  await db.sql`
    UPDATE follow_invites SET accepted_by = ${identityUser.id} WHERE token = ${token}
  `
  return json({ ok: true, id: inviterId })
}

async function handleUnfollow(id: string) {
  const { identityUser, db, response } = await requireUser()
  if (response || !identityUser || !db) return response!
  await db.sql`
    DELETE FROM follows WHERE follower_id = ${identityUser.id} AND followee_id = ${id}
  `
  return json({ ok: true })
}
