import { pino } from 'pino'

/*
  Structured logs without client personal data (spec §14): phone, email, comment and name are
  redacted wherever they appear in a logged object. Never log a request body as a whole.
*/
export const logger = pino({
  level: process.env.LOG_LEVEL ?? (process.env.NODE_ENV === 'test' ? 'silent' : 'info'),
  redact: {
    paths: [
      'phone', 'email', 'comment', 'clientName',
      '*.phone', '*.email', '*.comment', '*.clientName',
      'req.headers.authorization', 'req.headers.cookie',
      'req.headers["x-telegram-bot-api-secret-token"]',
    ],
    censor: '[redacted]',
  },
})
