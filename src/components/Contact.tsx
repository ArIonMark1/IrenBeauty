import { useRef, useState, type FormEvent } from 'react'
import { useI18n } from '../i18n/context'
import { CONTACTS, whatsappLink } from '../i18n/translations'
import { useBooking } from '../booking/context'
import Accent from './Accent'
import { BookingError, TOPICS, createBooking, type Topic } from '../booking/api'
import { useAvailability } from '../booking/useAvailability'
import { formatDay, toDateKey, toMonthKey } from '../booking/schedule'
import DateTimeField from './booking/DateTimeField'

type Status = 'idle' | 'sending' | 'success' | 'error' | 'taken'

/* Fields that failed the check of the last submit; texts are looked up on render so they follow the language */
type Errors = { slot?: boolean; name?: boolean; phone?: boolean; email?: boolean; consent?: boolean }

/* What was sent, shown under "Thank you" */
type Sent = { topic: Topic; date: Date; time: string }

type Pick = { date: Date | undefined; time: string }
const EMPTY_PICK: Pick = { date: undefined, time: '' }

/* «Запит на консультацію»: форма з поясненням, під нею прямі контакти */
export default function Contact() {
  const { t, lang } = useI18n()
  const c = t.contact
  const { topic, setTopic } = useBooking()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [{ date, time }, setPick] = useState<Pick>(EMPTY_PICK)
  const [message, setMessage] = useState('')
  const [consent, setConsent] = useState(false)
  const [website, setWebsite] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<Errors>({})
  const [sent, setSent] = useState<Sent | null>(null)
  const dateRef = useRef<HTMLButtonElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const phoneRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const consentRef = useRef<HTMLInputElement>(null)
  const availability = useAvailability()

  const topicLabel = (key: Topic) => t.services.items.find((item) => item.key === key)?.title ?? c.formTopicGeneral
  const summary = (s: Sent) => `${c.formSummaryLabel} · ${topicLabel(s.topic)} · ${formatDay(s.date, lang)} · ${s.time}`

  /* Після правки поля прибираємо його помилку й повідомлення про попереднє надсилання */
  const touched = (field?: keyof Errors) => {
    if (field) setErrors((e) => ({ ...e, [field]: false }))
    if (status !== 'idle' && status !== 'sending') setStatus('idle')
  }

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (status === 'sending') return

    /* In the order of the form, so focus goes to the first problem. The date is a button, not a control */
    const invalid: [keyof Errors, boolean, HTMLElement | null][] = [
      ['slot', !date || !time, dateRef.current],
      ['name', !name.trim(), nameRef.current],
      ['phone', !phoneRef.current?.checkValidity(), phoneRef.current],
      ['email', !emailRef.current?.checkValidity(), emailRef.current],
      ['consent', !consent, consentRef.current],
    ]
    setErrors(Object.fromEntries(invalid.map(([key, bad]) => [key, bad])))
    const first = invalid.find(([, bad]) => bad)
    if (first || !date) {
      setStatus('idle')
      first?.[2]?.focus()
      return
    }

    setStatus('sending')
    try {
      await createBooking({
        topic,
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
      setSent({ topic, date, time })
      setStatus('success')
      setName('')
      setPhone('')
      setEmail('')
      setPick(EMPTY_PICK)
      setMessage('')
      setConsent(false)
      setTopic('general')
      availability.refresh()
    } catch (err) {
      if (err instanceof BookingError && err.reason === 'slot_taken') {
        /* Someone was faster: keep everything but the time and show what is still free */
        setStatus('taken')
        setPick((p) => ({ ...p, time: '' }))
        availability.refresh(toMonthKey(date))
      } else {
        setStatus('error')
      }
    }
  }

  const sending = status === 'sending'
  const fieldError = (field: keyof Errors, text: string) =>
    errors[field] && <p className="field-error" id={`booking-${field}-error`}>{text}</p>
  const invalidProps = (field: keyof Errors) =>
    errors[field] ? { 'aria-invalid': true, 'aria-describedby': `booking-${field}-error` } : {}

  return (
    <section className="contact section-pad" id="contact" aria-labelledby="contact-title">
      <form className="booking-form" id="booking" aria-label={c.formTitle} onSubmit={onSubmit} noValidate data-reveal>
        <div className="form-head field-wide">
          <h2 id="contact-title"><Accent lead={c.title} em={c.titleEm} /></h2>
          <p className="contact-text">{c.text}</p>
          <div className="price-box">
            <h3>{c.priceTitle}</h3>
            <p>{c.priceText}</p>
            <a className="pill pill-outline" href={whatsappLink(c.waPrice)} target="_blank" rel="noreferrer">{c.priceCta}</a>
          </div>
        </div>
        <div className="field field-wide">
          <label htmlFor="booking-topic">{c.formTopic}</label>
          <div className="select-wrap">
            <select
              id="booking-topic"
              name="topic"
              value={topic}
              aria-describedby="booking-topic-hint"
              onChange={(e) => { setTopic(e.target.value as Topic); touched() }}
            >
              {TOPICS.map((key) => <option key={key} value={key}>{topicLabel(key)}</option>)}
            </select>
          </div>
          {/* Long topics are cut inside a narrow select, so the choice is repeated in full here */}
          <p className="field-hint" id="booking-topic-hint">{topicLabel(topic)}. {c.formTopicHint}</p>
        </div>
        <DateTimeField
          date={date}
          time={time}
          onDate={(d) => { setPick({ date: d, time: '' }); touched('slot') }}
          onTime={(v) => { setPick((p) => ({ ...p, time: v })); touched('slot') }}
          availability={availability}
          error={errors.slot ? c.formSlotRequired : ''}
          triggerRef={dateRef}
        />
        <p className="field-hint field-wide">{c.formRequiredHint}</p>
        <div className="field">
          <label htmlFor="booking-name">{c.formName}</label>
          <input
            ref={nameRef}
            id="booking-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={80}
            value={name}
            onChange={(e) => { setName(e.target.value); touched('name') }}
            {...invalidProps('name')}
          />
          {fieldError('name', c.formNameError)}
        </div>
        <div className="field">
          <label htmlFor="booking-phone">{c.formPhone}</label>
          <input
            ref={phoneRef}
            id="booking-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            pattern="\+?[0-9\s\(\)\-]{7,20}"
            placeholder="+39 …"
            value={phone}
            onChange={(e) => { setPhone(e.target.value); touched('phone') }}
            {...invalidProps('phone')}
          />
          {fieldError('phone', c.formPhoneError)}
        </div>
        <div className="field field-wide">
          <label htmlFor="booking-email">{c.formEmail}</label>
          <input
            ref={emailRef}
            id="booking-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            maxLength={120}
            placeholder="name@example.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); touched('email') }}
            {...invalidProps('email')}
          />
          {fieldError('email', c.formEmailError)}
          <p className="field-hint">{c.formEmailHint}</p>
        </div>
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
        <div className="field-wide">
          <div className="form-consent">
            <input
              ref={consentRef}
              id="booking-consent"
              name="consent"
              type="checkbox"
              required
              checked={consent}
              onChange={(e) => { setConsent(e.target.checked); touched('consent') }}
              {...invalidProps('consent')}
            />
            <label htmlFor="booking-consent">
              {c.formConsent}{' '}
              {/* New tab: leaving for #privacy here would unmount the form and lose what was typed */}
              <a href="#privacy" target="_blank" rel="noreferrer">{c.formConsentLink}</a>
            </label>
          </div>
          {fieldError('consent', c.formConsentError)}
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
        {date && time && (
          <div className="form-summary field-wide">
            <p><strong>{summary({ topic, date, time })}</strong></p>
            <p>{c.formSummaryNote}</p>
          </div>
        )}
        <div className="form-actions field-wide">
          <button className="pill pill-primary pill-lg" type="submit" disabled={sending}>
            {sending ? c.formSending : c.formSubmit}
          </button>
          <div className={`form-status${status === 'error' || status === 'taken' ? ' is-error' : ''}`} role="status" aria-live="polite">
            {status === 'success' && sent && (
              <>
                <p>{c.formSuccess}</p>
                <p><strong>{summary(sent)}</strong></p>
              </>
            )}
            {status === 'taken' && <p>{c.formSlotTaken}</p>}
            {status === 'error' && (
              <p>
                {c.formError}{' '}
                <a href={whatsappLink(c.waAdvice)} target="_blank" rel="noreferrer">{t.hero.ctaSecondary}</a>
              </p>
            )}
          </div>
        </div>
      </form>

      <div className="contact-intro" data-reveal>
        <p className="contact-quick-label">{c.quick}</p>
        <div className="contact-quick">
          <a className="pill pill-outline" href={whatsappLink(c.waAdvice)} target="_blank" rel="noreferrer">{c.whatsapp}</a>
          <a className="pill pill-outline" href={CONTACTS.telegram} target="_blank" rel="noreferrer">Telegram</a>
          <a className="pill pill-outline" href={CONTACTS.phoneHref}>{CONTACTS.phoneDisplay}</a>
        </div>
      </div>
    </section>
  )
}
