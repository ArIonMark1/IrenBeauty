import { DateTime } from 'luxon'
import type { EmailKind, Locale } from '../models/Booking.js'
import { STUDIO } from '../config/studio.js'
import { TIMEZONE } from '../config/schedule.js'

/*
  Client emails in the client's language (spec §9): received, confirmed (+ .ics), rejected,
  rescheduled (+ .ics), procedure (+ .ics, a treatment was assigned). Plain inline-styled HTML plus a text version for clients that block HTML.
*/
export type EmailData = {
  kind: EmailKind
  locale: Locale
  clientName: string
  service: string
  /* Consultation topic in the client's language; empty for a treatment */
  topic?: string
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
  topic: string
  date: string
  time: string
  duration: string
  minutes: string
  calendarNote: string
  /* Used instead of the consultation wording when the visit is a treatment */
  treatment: { confirmed: string; rescheduled: string; calendarNote: string }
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
      confirmed: 'Зустріч підтверджено: {service}, {date}',
      rejected: 'Вибраний час недоступний',
      rescheduled: 'Час зустрічі змінено: {service}, {date}',
      procedure: 'Запис на процедуру: {service}, {date}',
    },
    hello: 'Вітаємо, {name}!',
    lead: {
      received: 'Дякую, я отримала ваш запит. Я зв’яжуся з вами, щоб підтвердити день і час консультації.',
      confirmed: 'Вашу консультацію підтверджено: {day} о {time}.',
      rejected: 'Не можу підтвердити цей час. Напишіть мені, щоб знайти іншу дату.',
      rescheduled: 'Я перенесла вашу консультацію. Новий час нижче, його підтверджено.',
      procedure: 'Я записала вас на процедуру «{service}»: {day} о {time}.',
    },
    status: 'Статус',
    statusPending: 'очікує підтвердження Ірини',
    service: 'Зустріч',
    topic: 'Тема',
    date: 'Дата',
    time: 'Час',
    duration: 'Тривалість',
    minutes: '{n} хв',
    calendarNote: 'У вкладенні файл для вашого календаря: відкрийте його, щоб додати консультацію.',
    treatment: {
      confirmed: 'Вашу процедуру підтверджено: {day} о {time}.',
      rescheduled: 'Я перенесла вашу процедуру. Новий час нижче, його підтверджено.',
      calendarNote: 'У вкладенні файл для вашого календаря: відкрийте його, щоб додати процедуру.',
    },
    changeNote: 'Якщо плани зміняться, напишіть або зателефонуйте мені.',
    rejectedAction: 'Оберіть інший час на сайті або напишіть мені.',
    contacts: 'Мої контакти',
    phone: 'Телефон',
    address: 'Адреса',
    footer: 'Ви отримали цей лист, бо надіслали запит на консультацію на сайті IrenBeauty.',
  },
  en: {
    subject: {
      received: 'Request received: {service}, {date}',
      confirmed: 'Appointment confirmed: {service}, {date}',
      rejected: 'The time you chose is not available',
      rescheduled: 'Your appointment has moved: {service}, {date}',
      procedure: 'Treatment booked: {service}, {date}',
    },
    hello: 'Hello {name},',
    lead: {
      received: 'Thank you, I have received your request. I will get in touch to confirm the day and time of the consultation.',
      confirmed: 'Your consultation is confirmed for {day} at {time}.',
      rejected: 'I can’t confirm this time. Write to me to find another date.',
      rescheduled: 'I have moved your consultation to the new time below. It is confirmed.',
      procedure: 'I have booked your treatment, {service}, for {day} at {time}.',
    },
    status: 'Status',
    statusPending: 'waiting for Irina to confirm',
    service: 'Appointment',
    topic: 'Topic',
    date: 'Date',
    time: 'Time',
    duration: 'Duration',
    minutes: '{n} min',
    calendarNote: 'Open the attached file to add the consultation to your calendar.',
    treatment: {
      confirmed: 'Your treatment is confirmed for {day} at {time}.',
      rescheduled: 'I have moved your treatment to the new time below. It is confirmed.',
      calendarNote: 'Open the attached file to add the treatment to your calendar.',
    },
    changeNote: 'If your plans change, message or call me.',
    rejectedAction: 'Choose another time on the website or write to me.',
    contacts: 'My contacts',
    phone: 'Phone',
    address: 'Address',
    footer: 'You are getting this email because you sent a consultation request on the IrenBeauty website.',
  },
  it: {
    subject: {
      received: 'Richiesta ricevuta: {service}, {date}',
      confirmed: 'Appuntamento confermato: {service}, {date}',
      rejected: 'L’orario scelto non è disponibile',
      rescheduled: 'Appuntamento spostato: {service}, {date}',
      procedure: 'Trattamento prenotato: {service}, {date}',
    },
    hello: 'Ciao {name},',
    lead: {
      received: 'Grazie, ho ricevuto la tua richiesta. Ti contatterò per confermare giorno e orario della consulenza.',
      confirmed: 'La tua consulenza è confermata per il {day} alle {time}.',
      rejected: 'Non posso confermare questo orario. Scrivimi per trovare un’altra data.',
      rescheduled: 'Ho spostato la tua consulenza al nuovo orario indicato qui sotto. È confermata.',
      procedure: 'Ho prenotato il tuo trattamento, {service}, per il {day} alle {time}.',
    },
    status: 'Stato',
    statusPending: 'in attesa di conferma di Irina',
    service: 'Appuntamento',
    topic: 'Argomento',
    date: 'Data',
    time: 'Orario',
    duration: 'Durata',
    minutes: '{n} min',
    calendarNote: 'Apri il file allegato per aggiungere la consulenza al tuo calendario.',
    treatment: {
      confirmed: 'Il tuo trattamento è confermato per il {day} alle {time}.',
      rescheduled: 'Ho spostato il tuo trattamento al nuovo orario indicato qui sotto. È confermato.',
      calendarNote: 'Apri il file allegato per aggiungere il trattamento al tuo calendario.',
    },
    changeNote: 'Se cambi programma, scrivimi o chiamami.',
    rejectedAction: 'Scegli un altro orario sul sito o scrivimi.',
    contacts: 'I miei contatti',
    phone: 'Telefono',
    address: 'Indirizzo',
    footer: 'Ricevi questa email perché hai inviato una richiesta di consulenza sul sito IrenBeauty.',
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

  const day = DateTime.fromJSDate(d.startsAt, { zone: TIMEZONE })
    .setLocale(LUXON_LOCALE[d.locale])
    .toLocaleString({ day: 'numeric', month: 'long' })
  /* Only consultations have a topic */
  const isTreatment = !d.topic
  const leadText = isTreatment && (d.kind === 'confirmed' || d.kind === 'rescheduled') ? t.treatment[d.kind] : t.lead[d.kind]
  const lead = fill(leadText, { day, time, service: d.service })
  const withVisit = d.kind === 'confirmed' || d.kind === 'rescheduled' || d.kind === 'procedure'

  /* Rows of the details table; the rejected email names the time that did not work out */
  const rows: [string, string][] = [
    [t.service, d.service],
    ...(d.topic ? [[t.topic, d.topic] as [string, string]] : []),
    [t.date, date],
    [t.time, time],
  ]
  if (d.kind === 'received') rows.push([t.status, t.statusPending])
  if (withVisit) rows.push([t.duration, fill(t.minutes, { n: String(d.durationMinutes) })])

  const notes: string[] = []
  if (withVisit) notes.push(isTreatment ? t.treatment.calendarNote : t.calendarNote, t.changeNote)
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
    lead,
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
<p style="margin:0 0 20px;">${e(lead)}</p>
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
