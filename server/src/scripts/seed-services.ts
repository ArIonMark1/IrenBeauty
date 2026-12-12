import { loadEnv } from '../config/env.js'
import { connectDb, disconnectDb } from '../db.js'
import { seedServices, SERVICE_SEED } from '../booking/serviceSeed.js'

/* npm run seed: inserts or updates the six services in the database from MONGODB_URI */
const env = loadEnv()
await connectDb(env.MONGODB_URI, env.MONGODB_DB)
await seedServices()
console.log(`Seeded ${SERVICE_SEED.length} services into ${env.MONGODB_DB}`)
await disconnectDb()
