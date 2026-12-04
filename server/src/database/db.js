import Database from 'better-sqlite3'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { DEMO_PROFILE, SEEDED_PROFILES } from './profiles.js'

export function initializeDatabase(db) {
  db.pragma('foreign_keys = ON')
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS profiles (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      age INTEGER NOT NULL CHECK (age >= 18),
      photo TEXT NOT NULL,
      bio TEXT NOT NULL,
      city TEXT NOT NULL,
      interests TEXT NOT NULL DEFAULT '[]'
    );
    CREATE TABLE IF NOT EXISTS swipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      from_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      to_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      action TEXT NOT NULL CHECK (action IN ('like', 'pass')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      CHECK (from_user_id <> to_user_id),
      UNIQUE (from_user_id, to_user_id)
    );
    CREATE TABLE IF NOT EXISTS matches (
      id TEXT PRIMARY KEY,
      user1_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      user2_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      CHECK (user1_id < user2_id),
      UNIQUE (user1_id, user2_id)
    );
    CREATE INDEX IF NOT EXISTS idx_swipes_from_action ON swipes(from_user_id, action);
    CREATE INDEX IF NOT EXISTS idx_swipes_to_action ON swipes(to_user_id, action);
    CREATE INDEX IF NOT EXISTS idx_matches_user1 ON matches(user1_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_matches_user2 ON matches(user2_id, created_at DESC);
  `)
  return db
}

export function createDatabase(databasePath = ':memory:') {
  const resolvedPath = databasePath === ':memory:' ? databasePath : resolve(databasePath)
  if (resolvedPath !== ':memory:') mkdirSync(dirname(resolvedPath), { recursive: true })
  const db = new Database(resolvedPath)
  return initializeDatabase(db)
}

export function seedDatabase(db) {
  const insertUser = db.prepare('INSERT OR IGNORE INTO users (id) VALUES (?)')
  const insertProfile = db.prepare(`INSERT OR IGNORE INTO profiles (user_id, name, age, photo, bio, city, interests)
    VALUES (@id, @name, @age, @photo, @bio, @city, @interests)`)
  const seed = db.transaction(() => {
    insertUser.run(DEMO_PROFILE.id)
    insertProfile.run({ ...DEMO_PROFILE, interests: JSON.stringify(DEMO_PROFILE.interests) })
    for (const profile of SEEDED_PROFILES) {
      insertUser.run(profile.id)
      insertProfile.run({ ...profile, interests: JSON.stringify(profile.interests) })
    }
    const incoming = db.prepare("INSERT OR IGNORE INTO swipes (from_user_id, to_user_id, action) VALUES (?, ?, 'like')")
    for (const profileId of ['profile_03', 'profile_11', 'profile_18', 'profile_28']) incoming.run(profileId, DEMO_PROFILE.id)
  })
  seed()
  return db
}

export function openSeededDatabase(databasePath = process.env.DATABASE_PATH || './data/coy.sqlite') {
  return seedDatabase(createDatabase(databasePath))
}
