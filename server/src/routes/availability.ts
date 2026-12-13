import { Router } from 'express'
import { z } from 'zod'
import { Service } from '../models/Service.js'
import { loadBusy } from '../availability/busy.js'
import { bookableRange, monthDates, parseDate, slotsForDay } from '../availability/slots.js'
import { TIMEZONE } from '../config/schedule.js'
import { AppError } from '../http/errors.js'

/* GET /api/availability?serviceId=…&month=YYYY-MM: free start times per day (spec §12) */
export const availabilityRouter = Router()

const QuerySchema = z.object({
  serviceId: z.string().regex(/^[a-f0-9]{24}$/i),
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
})

availabilityRouter.get('/', async (req, res) => {
  const query = QuerySchema.safeParse(req.query)
  if (!query.success) throw new AppError('invalid', 400)
  const { serviceId, month } = query.data

  const service = await Service.findOne({ _id: serviceId, active: true }).lean()
  if (!service) throw new AppError('service_not_found', 404)

  const now = new Date()
  const { first, last } = bookableRange(now)
  const dates = (monthDates(month) ?? []).filter((d) => {
    const day = parseDate(d)
    return day !== null && day >= first && day <= last
  })

  let days: { date: string; slots: string[] }[] = []
  const firstDay = dates.length > 0 ? parseDate(dates[0]!) : null
  const lastDay = dates.length > 0 ? parseDate(dates[dates.length - 1]!) : null
  if (firstDay && lastDay) {
    const busy = await loadBusy({ start: firstDay.toJSDate(), end: lastDay.plus({ days: 1 }).toJSDate() }, now)
    days = dates
      .map((date) => ({ date, slots: slotsForDay(service, date, busy, now) }))
      .filter((d) => d.slots.length > 0)
  }

  res.json({ ok: true, timezone: TIMEZONE, serviceId, month, days })
})
