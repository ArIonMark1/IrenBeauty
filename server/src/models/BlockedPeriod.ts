import { Schema, model, type InferSchemaType } from 'mongoose'

/* A manual block (holiday, personal time): no bookings may overlap it */
const blockedPeriodSchema = new Schema(
  {
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    reason: { type: String, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
)

blockedPeriodSchema.index({ startsAt: 1, endsAt: 1 })

export type BlockedPeriodAttrs = InferSchemaType<typeof blockedPeriodSchema>
export const BlockedPeriod = model('BlockedPeriod', blockedPeriodSchema)
