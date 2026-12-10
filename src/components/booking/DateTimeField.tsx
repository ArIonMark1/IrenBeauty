import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/context'
import type { Lang } from '../../i18n/translations'
import { TIME_SLOTS } from '../../booking/schedule'

const BookingCalendar = lazy(() => import('./BookingCalendar'))

const DATE_LOCALES: Record<Lang, string> = { uk: 'uk-UA', en: 'en-GB', it: 'it-IT' }

type Props = {
  date: Date | undefined
  time: string
  onDate: (date: Date | undefined) => void
  onTime: (time: string) => void
}

/*
  Optional "preferred date & time" row of the booking form:
  a button that opens a calendar popover, plus a select with time slots.
  The time select stays disabled until a date is chosen.
*/
export default function DateTimeField({ date, time, onDate, onTime }: Props) {
  const { t, lang } = useI18n()
  const c = t.contact
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  /* Close on Escape (focus goes back to the button) and on a click outside the field */
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
    }
    const onPointer = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  const dateText = date
    ? new Intl.DateTimeFormat(DATE_LOCALES[lang], { weekday: 'long', day: 'numeric', month: 'long' }).format(date)
    : c.formDatePlaceholder

  /* Two grid cells of the form: date (left) and time (right); stacked on narrow screens */
  return (
    <>
      <div className="field">
        <label htmlFor="booking-date" id="booking-date-label">{c.formDate}</label>
        <div className="date-pick" ref={wrapRef}>
          <button
            ref={triggerRef}
            type="button"
            id="booking-date"
            className={`date-trigger${date ? ' has-value' : ''}`}
            /* name = field label + chosen date, e.g. "Date: Wednesday 17 December" */
            aria-labelledby="booking-date-label booking-date-text"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls="booking-date-popover"
            onClick={() => setOpen((v) => !v)}
          >
            <svg className="date-icon" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
              <path d="M3.5 10h17M8 3v4M16 3v4" />
            </svg>
            <span className="date-text" id="booking-date-text">{dateText}</span>
          </button>
          {date && (
            <button
              type="button"
              className="date-clear"
              aria-label={c.formDateClear}
              title={c.formDateClear}
              onClick={() => { onDate(undefined); onTime(''); triggerRef.current?.focus() }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>
            </button>
          )}
          {open && (
            <div className="date-popover" id="booking-date-popover" role="dialog" aria-label={c.formDateDialog}>
              <Suspense fallback={<div className="date-loading" aria-hidden="true" />}>
                <BookingCalendar
                  lang={lang}
                  label={c.formDateDialog}
                  selected={date}
                  onSelect={(d) => {
                    onDate(d)
                    setOpen(false)
                    triggerRef.current?.focus()
                  }}
                />
              </Suspense>
            </div>
          )}
        </div>
      </div>
      <div className="field">
        <label htmlFor="booking-time">{c.formTime}</label>
        <div className="select-wrap">
          <select
            id="booking-time"
            name="time"
            disabled={!date}
            value={time}
            onChange={(e) => onTime(e.target.value)}
          >
            <option value="">{c.formTimeAny}</option>
            {TIME_SLOTS.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
          </select>
        </div>
      </div>
    </>
  )
}
