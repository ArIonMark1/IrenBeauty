import { useRef, useState, type FormEvent } from 'react'
import { useI18n } from '../i18n/context'
import { CONTACTS } from '../i18n/translations'
import { useBooking } from '../booking/context'
import Accent from './Accent'
import { BookingError, SERVICE_KEYS, createBooking } from '../booking/api'
import { useAvailability } from '../booking/useAvailability'
import { toDateKey, toMonthKey } from '../booking/schedule'
import DateTimeField from './booking/DateTimeField'

type Status = 'idle' | 'sending' | 'success' | 'error' | 'taken' | 'needSlot'

/* Date and time belong to the service they were picked for: free times depend on its duration */
type Pick = { service: number | null; date: Date | undefined; time: string }
const EMPTY_PICK: Pick = { service: null, date: undefined, time: '' }

/* «Запишіться на консультацію» — текст ліворуч, форма запису праворуч */
export default function Contact() {
  const { t, lang } = useI18n()
  const c = t.contact
  const { service, setService } = useBooking()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [pick, setPick] = useState<Pick>(EMPTY_PICK)
  const [message, setMessage] = useState('')
  const [consent, setConsent] = useState(false)
  const [website, setWebsite] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const dateRef = useRef<HTMLButtonElement>(null)

  const serviceKey = service === null ? null : SERVICE_KEYS[service]
  const availability = useAvailability(serviceKey)

  /*
    The service can also change from outside the form (Results, footer). A date picked for another
    service is then simply not shown: derived here instead of reset in an effect.
  */
  const date = pick.service === service ? pick.date : undefined
  const time = date ? pick.time : ''

  /* Після правки поля прибираємо повідомлення про попереднє надсилання */
  const touched = () => {
    if (status !== 'idle' && status !== 'sending') setStatus('idle')
  }

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    /* The date is a button, not a form control, so the browser cannot require it */
    if (!serviceKey || !date || !time) {
      setStatus('needSlot')
      dateRef.current?.focus()
      return
    }
    setStatus('sending')
    try {
      await createBooking({
        service: serviceKey,
        date: toDateKey(date),
        time,
        clientName: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        comment: message.trim(),
        locale: lang,
        consent: true,
        website,
      })
      setStatus('success')
      setName('')
      setPhone('')
      setEmail('')
      setPick(EMPTY_PICK)
      setMessage('')
      setConsent(false)
      setService(null)
      availability.refresh()
    } catch (err) {
      if (err instanceof BookingError && err.reason === 'slot_taken') {
        /* Someone was faster: keep the day, drop the time and show what is still free */
        setStatus('taken')
        setPick((p) => ({ ...p, time: '' }))
        availability.refresh(toMonthKey(date))
      } else {
        setStatus('error')
      }
    }
  }

  const sending = status === 'sending'
  const statusText = {
    idle: '', sending: '', success: c.formSuccess, error: c.formError, taken: c.formSlotTaken, needSlot: c.formSlotRequired,
  }[status]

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
              required
              value={service === null ? '' : String(service)}
              onChange={(e) => { setService(e.target.value === '' ? null : Number(e.target.value)); touched() }}
            >
              <option value="">{c.formServicePlaceholder}</option>
              {t.services.items.map((item, i) => <option key={i} value={i}>{item.title}</option>)}
            </select>
          </div>
        </div>
        <DateTimeField
          enabled={service !== null}
          date={date}
          time={time}
          onDate={(d) => { setPick({ service, date: d, time: '' }); touched() }}
          onTime={(v) => { setPick((p) => ({ ...p, time: v })); touched() }}
          availability={availability}
          triggerRef={dateRef}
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
        <div className="field-wide form-consent">
          <input
            id="booking-consent"
            name="consent"
            type="checkbox"
            required
            checked={consent}
            onChange={(e) => { setConsent(e.target.checked); touched() }}
          />
          <label htmlFor="booking-consent">
            {c.formConsent}{' '}
            {/* New tab: leaving for #privacy here would unmount the form and lose what was typed */}
            <a href="#privacy" target="_blank" rel="noreferrer">{c.formConsentLink}</a>
          </label>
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
          <p className={`form-status${status === 'success' || status === 'idle' || status === 'sending' ? '' : ' is-error'}`} role="status" aria-live="polite">
            {statusText}
          </p>
        </div>
      </form>
    </section>
  )
}
