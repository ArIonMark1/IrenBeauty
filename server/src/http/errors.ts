import type { ErrorRequestHandler, RequestHandler } from 'express'
import { logger } from '../logger.js'

/*
  Every error the API returns is { ok: false, error: <code> } with a fixed code (spec §14):
  no messages from libraries, no stack traces.
*/
export class AppError extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
  ) {
    super(code)
    this.name = 'AppError'
  }
}

export class SlotTakenError extends AppError {
  constructor() {
    super('slot_taken', 409)
  }
}

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ ok: false, error: 'not_found' })
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.status).json({ ok: false, error: err.code })
    return
  }
  /* express.json() errors */
  const type = (err as { type?: string }).type
  if (type === 'entity.parse.failed') {
    res.status(400).json({ ok: false, error: 'invalid_json' })
    return
  }
  if (type === 'entity.too.large') {
    res.status(413).json({ ok: false, error: 'too_large' })
    return
  }
  /* Only the name and message: a stack or a request body could carry client data */
  const e = err instanceof Error ? err : new Error(String(err))
  logger.error({ errName: e.name, errMessage: e.message }, 'Unhandled error')
  res.status(500).json({ ok: false, error: 'internal' })
}
