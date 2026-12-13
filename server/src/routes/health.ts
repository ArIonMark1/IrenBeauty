import { Router } from 'express'
import mongoose from 'mongoose'

/* GET /api/health: for the host's health checks */
export const healthRouter = Router()

healthRouter.get('/', (_req, res) => {
  const db = mongoose.connection.readyState === 1
  res.status(db ? 200 : 503).json({ ok: db, db })
})
