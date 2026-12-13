import { DateTime } from 'luxon'
import type { EmailKind, Locale } from '../models/Booking.js'
import { STUDIO } from '../config/studio.js'
import { TIMEZONE } from '../config/schedule.js'

/*
  Client emails in the client's language (spec §9): received, confirmed (+ .ics), rejected,
  rescheduled (+ .ics). Plain inline-styled HTML plus a text version for clients that block HTML.
*/
export type EmailData = {
  kind: EmailKind
  locale: Locale
  clientName: string
  service: string
  startsAt: Date
  /* Length of the procedure itself, without the artist's buffer */
  durationMinutes: number
  /* Site address for "choose another time"; empty when unknown */
  siteUrl: string
}

type Texts = {
  subject: Record<EmailKind, string>
  hello: string
  lead: Record<EmailKind, string>
  status: string
  statusPending: string
  service: string
  date: string
  time: string
  duration: string
  minutes: string
  calendarNote: string
  changeNote: string
  rejectedAction: string
  contacts: string
  phone: string
  address: string
  footer: string
}

const TEXTS: Record<Locale, Texts> = {
  uk: {
    subject: {
      received: 'Заявку отримано: {service}, {date}',
      confirmed: 'Запис підтверджено: {service}, {date}',
      rejected: 'Вибраний час недоступний',
      rescheduled: 'Час запису змінено: {service}, {date}',
    },
    hello: 'Вітаємо, {name}!',
    lead: {
      received: 'Дякуємо за заявку. Майстер перевірить час і підтвердить запис. Коли це станеться, ми надішлемо ще один лист.',
      confirmed: 'Ваш запис підтверджено. Чекаємо на вас!',
      rejected: 'На жаль, майстер не може прийняти вас у вибраний час.',
      rescheduled: 'Час вашого запису змінено. Новий час нижче, запис підтверджено.',
    },
    status: 'Статус',
    statusPending: 'очікує підтвердження майстра',
    service: 'Послуга',
    date: 'Дата',
    time: 'Час',
    duration: 'Тривалість',
    minutes: '{n} хв',
    calendarNote: 'У вкладенні файл для вашого календаря: відкрийте його, щоб додати візит.',
    changeNote: 'Якщо плани зміняться, напишіть або зателефонуйте майстру.',
    rejectedAction: 'Оберіть, будь ласка, інший час на сайті або зв’яжіться з майстром.',
    contacts: 'Контакти майстра',
    phone: 'Телефон',
    address: 'Адреса',
    footer: 'Ви отримали цей лист, бо залишили заявку на запис на сайті IrenBeauty.',
  },
  en: {
    subject: {
      received: 'Request received: {service}, {date}',
      confirmed: 'Booking confirmed: {service}, {date}',
      rejected: 'The time you chose is not available',
      rescheduled: 'Your booking has moved: {service}, {date}',
    },
    hello: 'Hello {name},',
    lead: {
      received: 'Thank you for your request. The artist will check the time and confirm your booking, and we will email you again once she has.',
      confirmed: 'Your booking is confirmed. See you soon!',
      rejected: 'Unfortunately the artist cannot see you at the time you chose.',
      rescheduled: 'Your booking has moved to a new time, shown below. It is confirmed.',
    },
    status: 'Status',
    statusPending: 'waiting for the artist to confirm',
    service: 'Treatment',
    date: 'Date',
    time: 'Time',
    duration: 'Duration',
    minutes: '{n} min',
    calendarNote: 'Open the attached file to add the visit to your calendar.',
    changeNote: 'If your plans change, message or call the artist.',
    rejectedAction: 'Please choose another time on the website or get in touch with the artist.',
    contacts: 'The artist’s contacts',
    phone: 'Phone',
    address: 'Address',
    footer: 'You are getting this email because you sent a booking request on the IrenBeauty website.',
  },
  it: {
    subject: {
      received: 'Richiesta ricevuta: {service}, {date}',
      confirmed: 'Prenotazione confermata: {service}, {date}',
      rejected: 'L’orario scelto non è disponibile',
      rescheduled: 'Prenotazione spostata: {service}, {date}',
    },
    hello: 'Ciao {name},',
    lead: {
      received: 'Grazie per la richiesta. La specialista controllerà l’orario e confermerà la prenotazione: ti scriveremo di nuovo appena sarà confermata.',
      confirmed: 'La tua prenotazione è confermata. Ti aspettiamo!',
      rejected: 'Purtroppo la specialista non può riceverti all’orario che hai scelto.',
      rescheduled: 'La tua prenotazione è stata spostata al nuovo orario indicato qui sotto ed è confermata.',
    },
    status: 'Stato',
    statusPending: 'in attesa di conferma della specialista',
    service: 'Trattamento',
    date: 'Data',
    time: 'Orario',
    duration: 'Durata',
    minutes: '{n} min',
    calendarNote: 'Apri il file allegato per aggiungere la visita al tuo calendario.',
    changeNote: 'Se cambi programma, scrivi o chiama la specialista.',
    rejectedAction: 'Scegli un altro orario sul sito o contatta la specialista.',
    contacts: 'Contatti della specialista',
    phone: 'Telefono',
    address: 'Indirizzo',
    footer: 'Ricevi questa email perché hai inviato una richiesta di prenotazione sul sito IrenBeauty.',
  },
}

const LUXON_LOCALE: Record<Locale, string> = { uk: 'uk', en: 'en-GB', it: 'it' }

const COLORS = { bg: '#f8f4ee', card: '#ffffff', fg: '#4a3d35', muted: '#8a7a70', accent: '#94545a', line: '#eadfd6' }

const fill = (s: string, vars: Record<string, string>) => s.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m)

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/* "середа, 16 грудня 2026" and "13:00" in Rome time, in the client's language */
export function formatVisit(startsAt: Date, locale: Locale): { date: string; time: string } {
  const dt = DateTime.fromJSDate(startsAt, { zone: TIMEZONE }).setLocale(LUXON_LOCALE[locale])
  return {
    date: dt.toLocaleString({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    time: dt.toFormat('HH:mm'),
  }
}

export function renderEmail(d: EmailData): { subject: string; html: string; text: string } {
  const t = TEXTS[d.locale]
  const { date, time } = formatVisit(d.startsAt, d.locale)
  const subject = fill(t.subject[d.kind], { service: d.service, date })

  /* Rows of the details table; the rejected email names the time that did not work out */
  const rows: [string, string][] = [
    [t.service, d.service],
    [t.date, date],
    [t.time, time],
  ]
  if (d.kind === 'received') rows.push([t.status, t.statusPending])
  if (d.kind === 'confirmed' || d.kind === 'rescheduled') rows.push([t.duration, fill(t.minutes, { n: String(d.durationMinutes) })])

  const notes: string[] = []
  if (d.kind === 'confirmed' || d.kind === 'rescheduled') notes.push(t.calendarNote, t.changeNote)
  if (d.kind === 'rejected') notes.push(t.rejectedAction)

  const contacts: [string, string, string][] = [
    [t.phone, STUDIO.phoneDisplay, STUDIO.phoneHref],
    ['WhatsApp', STUDIO.phoneDisplay, STUDIO.whatsapp],
    ['Instagram', STUDIO.instagramHandle, STUDIO.instagram],
    [t.address, STUDIO.address, ''],
  ]
  const showSite = d.kind === 'rejected' && d.siteUrl !== ''

  const text = [
    fill(t.hello, { name: d.clientName }),
    '',
    t.lead[d.kind],
    '',
    ...rows.map(([k, v]) => `${k}: ${v}`),
    ...(notes.length ? ['', ...notes] : []),
    ...(showSite ? ['', d.siteUrl] : []),
    '',
    `${t.contacts}:`,
    ...contacts.map(([k, v]) => `${k}: ${v}`),
    '',
    '--',
    `${STUDIO.name} · ${STUDIO.address}`,
    t.footer,
  ].join('\n')

  const e = escapeHtml
  const cell = 'padding:6px 0;vertical-align:top;'
  const html = `<!doctype html>
<html lang="${d.locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(subject)}</title></head>
<body style="margin:0;padding:0;background:${COLORS.bg};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.bg};"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${COLORS.card};border:1px solid ${COLORS.line};border-radius:18px;font-family:Georgia,'Times New Roman',serif;color:${COLORS.fg};">
<tr><td style="padding:28px 32px 8px;font-size:26px;letter-spacing:.02em;color:${COLORS.accent};">${STUDIO.name}</td></tr>
<tr><td style="padding:8px 32px 0;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;">
<p style="margin:0 0 12px;">${e(fill(t.hello, { name: d.clientName }))}</p>
<p style="margin:0 0 20px;">${e(t.lead[d.kind])}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-top:1px solid ${COLORS.line};border-bottom:1px solid ${COLORS.line};margin:0 0 20px;">
${rows.map(([k, v]) => `<tr><td style="${cell}width:38%;color:${COLORS.muted};">${e(k)}</td><td style="${cell}font-weight:bold;">${e(v)}</td></tr>`).join('\n')}
</table>
${notes.map((n) => `<p style="margin:0 0 12px;">${e(n)}</p>`).join('\n')}
${showSite ? `<p style="margin:0 0 20px;"><a href="${e(d.siteUrl)}" style="display:inline-block;padding:10px 22px;border-radius:999px;background:${COLORS.accent};color:#ffffff;text-decoration:none;">${e(STUDIO.name)}</a></p>` : ''}
<p style="margin:20px 0 6px;font-weight:bold;">${e(t.contacts)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 8px;">
${contacts.map(([k, v, href]) => `<tr><td style="${cell}width:38%;color:${COLORS.muted};">${e(k)}</td><td style="${cell}">${href ? `<a href="${e(href)}" style="color:${COLORS.accent};">${e(v)}</a>` : e(v)}</td></tr>`).join('\n')}
</table>
</td></tr>
<tr><td style="padding:16px 32px 28px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:${COLORS.muted};">${e(t.footer)}</td></tr>
</table>
</td></tr></table>
</body></html>`

  return { subject, html, text }
}
