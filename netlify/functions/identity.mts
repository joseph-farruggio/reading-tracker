import type { UserLoginEvent, UserSignupEvent } from '@netlify/functions'
import { getDatabase } from '@netlify/database'

async function upsertUser(event: UserSignupEvent | UserLoginEvent) {
  const user = event.user
  const email = user.email
  if (!email) return

  const db = getDatabase()
  const name = user.name || email.split('@')[0] || 'Reader'
  const avatar = user.pictureUrl || null
  const usernameBase =
    email.split('@')[0].toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 24) || 'reader'

  const existing = await db.sql<{ id: string }>`SELECT id FROM users WHERE id = ${user.id} LIMIT 1`
  if (existing[0]) {
    await db.sql`
      UPDATE users
      SET email = ${email}, name = ${name}, avatar_url = ${avatar}
      WHERE id = ${user.id}
    `
    return
  }

  let username = usernameBase
  const taken = await db.sql<{ id: string }>`SELECT id FROM users WHERE username = ${username} LIMIT 1`
  if (taken[0]) username = `${username}${user.id.slice(0, 6)}`

  await db.sql`
    INSERT INTO users (id, email, name, avatar_url, username)
    VALUES (${user.id}, ${email}, ${name}, ${avatar}, ${username})
  `
}

export default {
  async userSignup(event: UserSignupEvent) {
    try {
      await upsertUser(event)
    } catch (err) {
      console.error('identity userSignup', err)
    }
  },
  async userLogin(event: UserLoginEvent) {
    try {
      await upsertUser(event)
    } catch (err) {
      console.error('identity userLogin', err)
    }
  },
}
