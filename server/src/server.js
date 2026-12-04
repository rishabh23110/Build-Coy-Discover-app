import 'dotenv/config'
import { openSeededDatabase } from './database/db.js'
import { createApp } from './app.js'

const port = Number(process.env.PORT || 4000)
const db = openSeededDatabase(process.env.DATABASE_PATH || './data/coy.sqlite')
const app = createApp({ db, currentUserId: process.env.DEMO_USER_ID || 'user_demo' })

const server = app.listen(port, () => console.log(`Coy API listening on http://localhost:${port}`))
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => { db.close(); process.exit(0) }))
}
