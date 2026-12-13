import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose'

/*
  A bookable service (spec §3). `key` is a stable slug the site uses to find the service
  (the site lists services by index in translations.ts, in the same order as SERVICE_SEED).
*/
const serviceSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    durationMinutes: { type: Number, required: true, min: 30 },
    bufferMinutes: { type: Number, required: true, min: 0 },
    active: { type: Boolean, required: true, default: true },
  },
  { timestamps: true },
)

export type ServiceAttrs = InferSchemaType<typeof serviceSchema>
export type ServiceDoc = HydratedDocument<ServiceAttrs>
export const Service = model('Service', serviceSchema)
