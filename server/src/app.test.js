import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createApp } from './app.js'
import { createDatabase, seedDatabase } from './database/db.js'

describe('Coy discovery API', () => {
  let db
  let app
  let folder

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'coy-test-'))
    db = seedDatabase(createDatabase(join(folder, 'test.sqlite')))
    app = createApp({ db, currentUserId: 'user_demo' })
  })

  afterEach(() => {
    if (db?.open) db.close()
    if (folder) rmSync(folder, { recursive: true, force: true })
  })

  it('GET /feed returns all and only profiles the demo user has not swiped on', async () => {
    const response = await request(app).get('/feed').expect(200)
    expect(response.body.profiles).toHaveLength(36)
    expect(response.body.profiles.some((profile) => profile.id === 'user_demo')).toBe(false)
    expect(response.body.profiles.every((profile) => !['profileId', 'action', 'likedYou', 'incomingLike'].some((key) => key in profile))).toBe(true)
    expect(response.body.profiles.map((profile) => profile.id)).toContain('profile_03') // Incoming likes do not alter the feed shape.
  })

  it('a liked profile disappears from the feed', async () => {
    await request(app).post('/swipe').send({ profileId: 'profile_01', action: 'like' }).expect(200)
    const feed = await request(app).get('/feed').expect(200)
    expect(feed.body.profiles.some((profile) => profile.id === 'profile_01')).toBe(false)
  })

  it('a passed profile disappears from the feed', async () => {
    await request(app).post('/swipe').send({ profileId: 'profile_02', action: 'pass' }).expect(200)
    const feed = await request(app).get('/feed').expect(200)
    expect(feed.body.profiles.some((profile) => profile.id === 'profile_02')).toBe(false)
  })

  it('creates a match when the other profile has already liked the demo user', async () => {
    const response = await request(app).post('/swipe').send({ profileId: 'profile_03', action: 'like' }).expect(200)
    expect(response.body).toMatchObject({ success: true, matched: true, match: { profile: { id: 'profile_03' } } })
    expect(response.body.match.id).toEqual(expect.any(String))
  })

  it('does not create or reveal a match for a one-sided like', async () => {
    const response = await request(app).post('/swipe').send({ profileId: 'profile_01', action: 'like' }).expect(200)
    expect(response.body).toEqual({ success: true, matched: false })
    const matches = await request(app).get('/matches').expect(200)
    expect(matches.body.matches).toEqual([])
    expect(JSON.stringify(matches.body)).not.toContain('profile_03')
  })

  it('GET /matches returns only mutual matches', async () => {
    await request(app).post('/swipe').send({ profileId: 'profile_03', action: 'like' }).expect(200)
    const response = await request(app).get('/matches').expect(200)
    expect(response.body.matches).toHaveLength(1)
    expect(response.body.matches[0].profile.id).toBe('profile_03')
    expect(JSON.stringify(response.body)).not.toContain('profile_11')
  })

  it('rejects duplicate swipes', async () => {
    await request(app).post('/swipe').send({ profileId: 'profile_01', action: 'pass' }).expect(200)
    const response = await request(app).post('/swipe').send({ profileId: 'profile_01', action: 'like' }).expect(409)
    expect(response.body).toEqual({ success: false, error: 'You have already responded to this profile.' })
  })

  it('persists swipes after a database connection is reopened', async () => {
    await request(app).post('/swipe').send({ profileId: 'profile_06', action: 'pass' }).expect(200)
    const dbPath = join(folder, 'test.sqlite')
    db.close()
    db = seedDatabase(createDatabase(dbPath))
    app = createApp({ db, currentUserId: 'user_demo' })
    const response = await request(app).get('/feed').expect(200)
    expect(response.body.profiles.some((profile) => profile.id === 'profile_06')).toBe(false)
  })

  it('never exposes incoming likes in feed, swipe, or match responses', async () => {
    const feed = await request(app).get('/feed').expect(200)
    const oneSided = await request(app).post('/swipe').send({ profileId: 'profile_11', action: 'pass' }).expect(200)
    const matches = await request(app).get('/matches').expect(200)
    expect(oneSided.body).toEqual({ success: true, matched: false })
    for (const body of [feed.body, oneSided.body, matches.body]) {
      const json = JSON.stringify(body).toLowerCase()
      expect(json).not.toContain('incoming')
      expect(json).not.toContain('likedyou')
      expect(json).not.toContain('likes you')
    }
    expect(matches.body.matches).toEqual([])
  })

  it('validates profile IDs and swipe actions', async () => {
    await request(app).post('/swipe').send({ profileId: 'no_such_person', action: 'like' }).expect(404)
    await request(app).post('/swipe').send({ profileId: 'profile_01', action: 'super-like' }).expect(400)
    await request(app).post('/swipe').send({ action: 'like' }).expect(400)
  })
})
