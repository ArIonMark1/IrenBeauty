import { createApp } from './app.js'
import { loadEnv } from './config/env.js'
import { connectDb, disconnectDb } from './db.js'
import { startJobs } from './jobs.js'
import { logger } from './logger.js'

/* Production entry point: npm start (after npm run build) or npm run dev */
const env = loadEnv()
await connectDb(env.MONGODB_URI, env.MONGODB_DB)

const app = createApp({ env })
const server = app.listen(env.PORT, () => logger.info({ port: env.PORT }, 'Booking API listening'))
const jobs = startJobs()

async function shutdown(signal: string) {
  logger.info({ signal }, 'Shutting down')
  jobs.forEach((j) => void j.stop())
  server.close()
  await disconnectDb()
  process.exit(0)
}

process.on('SIGTERM', () => void shutdown('SIGTERM'))
process.on('SIGINT', () => void shutdown('SIGINT'))
