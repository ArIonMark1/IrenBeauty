import mongoose from 'mongoose'
import { Service } from './models/Service.js'
import { Booking } from './models/Booking.js'
import { SlotLock } from './models/SlotLock.js'
import { BlockedPeriod } from './models/BlockedPeriod.js'

/* Connects and makes sure every index exists (the unique slot index is what prevents double booking) */
export async function connectDb(uri: string, dbName: string): Promise<void> {
  await mongoose.connect(uri, { dbName })
  await Promise.all([Service, Booking, SlotLock, BlockedPeriod].map((m) => m.createIndexes()))
}

export async function disconnectDb(): Promise<void> {
  await mongoose.disconnect()
}
