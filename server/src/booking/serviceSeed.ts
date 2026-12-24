import { Service } from '../models/Service.js'

/*
  The six services from spec §3, in the same order as services.items in src/i18n/translations.ts.
  "From 60 min" services are booked as 60 minutes in the MVP; the artist adjusts longer visits by hand.
*/
/*
  A consultation is a talk, not a treatment: the site books only this one. The length is temporary until
  the artist confirms it. The treatments below stay in the catalogue for later visits and old bookings.
*/
export const CONSULTATION_KEY = 'consultation'
export const CONSULTATION_MINUTES = 30

export const SERVICE_SEED = [
  { key: CONSULTATION_KEY, name: 'Консультація', durationMinutes: CONSULTATION_MINUTES, bufferMinutes: 30 },
  { key: 'pmu', name: 'Перманентний макіяж', durationMinutes: 90, bufferMinutes: 30 },
  { key: 'skincare', name: 'Догляд за шкірою', durationMinutes: 60, bufferMinutes: 30 },
  { key: 'microneedling', name: 'Мікронідлінг', durationMinutes: 60, bufferMinutes: 30 },
  { key: 'body', name: 'Естетика та корекція тіла', durationMinutes: 60, bufferMinutes: 30 },
  { key: 'acne', name: 'Лікування пігментації та АКНЕ', durationMinutes: 60, bufferMinutes: 30 },
  { key: 'removal', name: 'Виведення перманентного макіяжу та тату', durationMinutes: 60, bufferMinutes: 30 },
] as const

/* Inserts missing services and updates existing ones by key; never deletes */
export async function seedServices(): Promise<void> {
  await Service.bulkWrite(
    SERVICE_SEED.map((s) => ({
      updateOne: {
        filter: { key: s.key },
        update: { $set: { ...s, active: true } },
        upsert: true,
      },
    })),
  )
}
