import { useState, type FormEvent } from 'react'
import { useI18n } from '../i18n/context'
import { CONTACTS, translations } from '../i18n/translations'
import { useBooking } from '../booking/context'
import Accent from './Accent'
import { submitBooking } from '../booking/submitBooking'
import { toDateKey } from '../booking/schedule'
import DateTimeField from './booking/DateTimeField'

type Status = 'idle' | 'sending' | 'success' | 'error'

/* «Запишіться на консультацію» — текст ліворуч, форма запису праворуч */
export default function Contact() {
  const { t, lang } = useI18n()
  const c = t.contact
  const { service, setService } = useBooking()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [date, setDate] = useState<Date | undefined>()
  const [time, setTime] = useState('')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [status, setStatus] = useState<Status>('idle')

  /* Після правки поля прибираємо повідомлення про попереднє надсилання */
  const touched = () => {
    if (status === 'success' || status === 'error') setStatus('idle')
  }

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setStatus('sending')
    try {
      await submitBooking({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        /* майстриня отримує назву послуги українською, незалежно від мови сайту */
        service: service === null ? '' : translations.uk.services.items[service].title,
        /* preferred slot, optional: YYYY-MM-DD and HH:MM, or empty strings */
        date: date ? toDateKey(date) : '',
        time: date ? time : '',
        message: message.trim(),
        lang,
        website,
      })
      setStatus('success')
      setName('')
      setPhone('')
      setEmail('')
      setDate(undefined)
      setTime('')
      setMessage('')
      setService(null)
    } catch {
      setStatus('error')
    }
  }

  const sending = status === 'sending'

  return (
    <section className="contact section-pad" id="contact" aria-labelledby="contact-title">
      <div className="contact-intro" data-reveal>
        <h2 id="contact-title"><Accent lead={c.title} em={c.titleEm} /></h2>
        <p className="contact-text">{c.text}</p>
        <p className="contact-quick-label">{c.quick}</p>
        <div className="contact-quick">
          <a className="pill pill-outline" href={CONTACTS.whatsapp} target="_blank" rel="noreferrer">{c.whatsapp}</a>
          <a className="pill pill-outline" href={CONTACTS.telegram} target="_blank" rel="noreferrer">Telegram</a>
          <a className="pill pill-outline" href={CONTACTS.phoneHref}>{CONTACTS.phoneDisplay}</a>
        </div>
      </div>

      <form className="booking-form" id="booking" aria-label={c.formTitle} onSubmit={onSubmit} data-reveal>
        <div className="field">
          <label htmlFor="booking-name">{c.formName}</label>
          <input
            id="booking-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={80}
            value={name}
            onChange={(e) => { setName(e.target.value); touched() }}
          />
        </div>
        <div className="field">
          <label htmlFor="booking-phone">{c.formPhone}</label>
          <input
            id="booking-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            pattern="\+?[0-9\s\(\)\-]{7,20}"
            placeholder="+39 …"
            value={phone}
            onChange={(e) => { setPhone(e.target.value); touched() }}
          />
        </div>
        <div className="field field-wide">
          <label htmlFor="booking-email">{c.formEmail}</label>
          <input
            id="booking-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            maxLength={120}
            placeholder="name@example.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); touched() }}
          />
        </div>
        <div className="field field-wide">
          <label htmlFor="booking-service">{c.formService}</label>
          <div className="select-wrap">
            <select
              id="booking-service"
              name="service"
              value={service === null ? '' : String(service)}
              onChange={(e) => { setService(e.target.value === '' ? null : Number(e.target.value)); touched() }}
            >
              <option value="">{c.formServicePlaceholder}</option>
              {t.services.items.map((item, i) => <option key={i} value={i}>{item.title}</option>)}
            </select>
          </div>
        </div>
        <DateTimeField
          date={date}
          time={time}
          onDate={(d) => { setDate(d); touched() }}
          onTime={(v) => { setTime(v); touched() }}
        />
        <div className="field field-wide">
          <label htmlFor="booking-message">{c.formMessage}</label>
          <textarea
            id="booking-message"
            name="message"
            rows={3}
            maxLength={1000}
            placeholder={c.formMessagePlaceholder}
            value={message}
            onChange={(e) => { setMessage(e.target.value); touched() }}
          />
        </div>
        {/* Bot trap: people never see this field; if a bot fills it in, the API quietly drops the request */}
        <div className="form-trap" aria-hidden="true">
          <label htmlFor="booking-website">Website</label>
          <input
            id="booking-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>
        <div className="form-actions field-wide">
          <button className="pill pill-primary pill-lg" type="submit" disabled={sending}>
            {sending ? c.formSending : c.formSubmit}
          </button>
          <p className={`form-status${status === 'error' ? ' is-error' : ''}`} role="status" aria-live="polite">
            {status === 'success' ? c.formSuccess : status === 'error' ? c.formError : ''}
          </p>
        </div>
      </form>
    </section>
  )
}
