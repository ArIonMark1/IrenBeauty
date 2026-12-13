import { Router } from 'express'
import { Service } from '../models/Service.js'

/* GET /api/services: active services with their durations (spec §12) */
export const servicesRouter = Router()

servicesRouter.get('/', async (_req, res) => {
  const services = await Service.find({ active: true }).sort({ _id: 1 }).lean()
  res.json({
    ok: true,
    services: services.map((s) => ({
      id: String(s._id),
      key: s.key,
      name: s.name,
      durationMinutes: s.durationMinutes,
      bufferMinutes: s.bufferMinutes,
    })),
  })
})
