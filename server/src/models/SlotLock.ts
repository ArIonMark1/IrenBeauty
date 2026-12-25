import { Schema, model, type InferSchemaType } from 'mongoose'

/*
  One document per 30-minute chunk a booking occupies (service + buffer).
  The unique index on (calendarId, slotStartsAt) is what makes double booking impossible:
  two transactions that touch the same chunk cannot both commit.
*/
export const SLOT_LOCK_STATUSES = ['pending', 'confirmed'] as const

const slotLockSchema = new Schema(
  {
    calendarId: { type: String, required: true },
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
    slotStartsAt: { type: Date, required: true },
    status: { type: String, enum: SLOT_LOCK_STATUSES, required: true },
  },
  { timestamps: false },
)

slotLockSchema.index({ calendarId: 1, slotStartsAt: 1 }, { unique: true })
slotLockSchema.index({ bookingId: 1 })

export type SlotLockAttrs = InferSchemaType<typeof slotLockSchema>
export const SlotLock = model('SlotLock', slotLockSchema)
