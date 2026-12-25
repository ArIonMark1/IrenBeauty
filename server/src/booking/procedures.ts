import { Service, type ServiceAttrs } from '../models/Service.js'
import type { ServiceTiming } from '../availability/slots.js'
import { CONSULTATION_KEY, SERVICE_SEED } from './serviceSeed.js'

/* Treatments the artist can assign to a booking from Telegram: the catalogue without the consultation */
export const PROCEDURES = SERVICE_SEED.filter((s) => s.key !== CONSULTATION_KEY)

/* Lengths offered in the bot, in minutes; multiples of the 30-minute grid */
export const PROCEDURE_DURATIONS = [60, 90, 120, 150, 180]

/* The treatment with the chosen length and its own buffer, or null when there is no such choice */
export async function findProcedure(
  key: string,
  durationMinutes: number,
): Promise<{ service: ServiceAttrs & { _id: unknown }; timing: ServiceTiming } | null> {
  if (key === CONSULTATION_KEY || !PROCEDURE_DURATIONS.includes(durationMinutes)) return null
  const service = await Service.findOne({ key, active: true }).lean()
  return service && { service, timing: { durationMinutes, bufferMinutes: service.bufferMinutes } }
}
