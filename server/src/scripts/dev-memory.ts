import { MongoMemoryReplSet } from 'mongodb-memory-server'
import { createApp } from '../app.js'
import { connectDb } from '../db.js'
import { seedServices } from '../booking/serviceSeed.js'
import { startJobs } from '../jobs.js'
import { logger } from '../logger.js'

/*
  npm run dev:memory: runs the API on a throwaway in-memory MongoDB replica set (transactions work),
  with the services seeded. No Atlas account or .env needed. Data is lost on exit.
*/
const replSet = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' } })
await connectDb(replSet.getUri(), 'irenbeauty-dev')
await seedServices()

const port = Number(process.env.PORT ?? 3000)
const app = createApp({ env: { CLIENT_PUBLIC_URL: 'http://localhost:5173', BOOKING_HOLD_MINUTES: 30 } })
const server = app.listen(port, () => logger.info({ port }, 'Booking API (in-memory MongoDB) listening'))
const jobs = startJobs()

async function shutdown() {
  jobs.forEach((j) => void j.stop())
  server.close()
  await replSet.stop()
  process.exit(0)
}

process.on('SIGINT', () => void shutdown())
process.on('SIGTERM', () => void shutdown())
