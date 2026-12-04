import express from 'express'
import cors from 'cors'
import { randomUUID } from 'node:crypto'

function serializeProfile(row) {
  return { id: row.user_id, name: row.name, age: row.age, photo: row.photo, bio: row.bio, city: row.city, interests: JSON.parse(row.interests) }
}

export function createApp({ db, currentUserId = process.env.DEMO_USER_ID || 'user_demo' }) {
  if (!db) throw new Error('createApp requires a database connection')
  const app = express()
  app.disable('x-powered-by')
  app.use(cors())
  app.use(express.json({ limit: '16kb' }))

  app.get('/health', (_req, res) => res.json({ success: true }))

  app.get('/feed', (_req, res, next) => {
    try {
      const rows = db.prepare(`SELECT p.user_id, p.name, p.age, p.photo, p.bio, p.city, p.interests
        FROM profiles p
        WHERE p.user_id <> ?
          AND NOT EXISTS (
            SELECT 1 FROM swipes s WHERE s.from_user_id = ? AND s.to_user_id = p.user_id
          )
        ORDER BY p.user_id ASC`).all(currentUserId, currentUserId)
      res.json({ profiles: rows.map(serializeProfile) })
    } catch (error) { next(error) }
  })

  app.post('/swipe', (req, res, next) => {
    const { profileId, action } = req.body || {}
    if (typeof profileId !== 'string' || profileId.length < 1 || profileId.length > 100) {
      return res.status(400).json({ success: false, error: 'A valid profileId is required.' })
    }
    if (!['like', 'pass'].includes(action)) {
      return res.status(400).json({ success: false, error: 'Action must be "like" or "pass".' })
    }
    try {
      const target = db.prepare('SELECT p.user_id, p.name, p.age, p.photo, p.bio, p.city, p.interests FROM profiles p WHERE p.user_id = ?').get(profileId)
      if (!target || profileId === currentUserId) return res.status(404).json({ success: false, error: 'That profile could not be found.' })

      const recordSwipe = db.transaction(() => {
        const existing = db.prepare('SELECT 1 FROM swipes WHERE from_user_id = ? AND to_user_id = ?').get(currentUserId, profileId)
        if (existing) return { duplicate: true }

        db.prepare('INSERT INTO swipes (from_user_id, to_user_id, action) VALUES (?, ?, ?)').run(currentUserId, profileId, action)
        if (action !== 'like') return { matched: false }

        // Incoming likes are consulted only inside this transaction. They are never serialized.
        const reciprocal = db.prepare("SELECT 1 FROM swipes WHERE from_user_id = ? AND to_user_id = ? AND action = 'like'").get(profileId, currentUserId)
        if (!reciprocal) return { matched: false }

        const [user1, user2] = [currentUserId, profileId].sort()
        const matchId = randomUUID()
        db.prepare('INSERT OR IGNORE INTO matches (id, user1_id, user2_id) VALUES (?, ?, ?)').run(matchId, user1, user2)
        const match = db.prepare('SELECT id FROM matches WHERE user1_id = ? AND user2_id = ?').get(user1, user2)
        return { matched: true, matchId: match.id }
      }).immediate()

      if (recordSwipe.duplicate) return res.status(409).json({ success: false, error: 'You have already responded to this profile.' })
      if (!recordSwipe.matched) return res.json({ success: true, matched: false })
      res.json({ success: true, matched: true, match: { id: recordSwipe.matchId, profile: serializeProfile(target) } })
    } catch (error) { next(error) }
  })

  app.get('/matches', (_req, res, next) => {
    try {
      const rows = db.prepare(`SELECT m.id AS match_id, p.user_id, p.name, p.age, p.photo, p.bio, p.city, p.interests
        FROM matches m
        JOIN profiles p ON p.user_id = CASE WHEN m.user1_id = ? THEN m.user2_id ELSE m.user1_id END
        WHERE m.user1_id = ? OR m.user2_id = ?
        ORDER BY m.created_at DESC, m.id`).all(currentUserId, currentUserId, currentUserId)
      res.json({ matches: rows.map((row) => ({ id: row.match_id, profile: serializeProfile(row) })) })
    } catch (error) { next(error) }
  })

  app.use((_req, res) => res.status(404).json({ success: false, error: 'Route not found.' }))
  app.use((error, _req, res, _next) => {
    if (error?.type === 'entity.parse.failed') return res.status(400).json({ success: false, error: 'Request body must be valid JSON.' })
    // Keep SQL and internal errors out of API responses.
    console.error('API error:', error.message)
    res.status(500).json({ success: false, error: 'Something went wrong. Please try again.' })
  })
  return app
}
