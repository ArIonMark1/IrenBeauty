import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/context'
import { whatsappLink } from '../../i18n/translations'
import type { Availability } from '../../booking/useAvailability'
import { MAX_DAYS_AHEAD, addDays, formatDay, toDateKey, toMonthKey } from '../../booking/schedule'

const BookingCalendar = lazy(() => import('./BookingCalendar'))

const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1)

type Props = {
  date: Date | undefined
  time: string
  onDate: (date: Date | undefined) => void
  onTime: (time: string) => void
  availability: Availability
  /* Message of a submit without day and time; empty otherwise */
  error: string
  triggerRef: React.RefObject<HTMLButtonElement | null>
  timeRef: React.RefObject<HTMLSelectElement | null>
}

/*
  "Day & time" row of the booking form: a button that opens a calendar popover with the days
  that still have free slots, plus a select with the free start times of the chosen day.
  The time select stays disabled until a date is chosen.
*/
export default function DateTimeField({ date, time, onDate, onTime, availability, error, triggerRef, timeRef }: Props) {
  const { t, lang } = useI18n()
  const c = t.contact
  const [open, setOpen] = useState(false)
  /* Paging range and displayed month; set each time the calendar opens */
  const [view, setView] = useState<{ first: Date; last: Date; month: Date } | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const restoreFocus = useRef(false)

  /*
    Focus returns to the button only after the popover is gone. Doing it in the Escape handler raced with
    the calendar's autoFocus (the lazy chunk can finish loading right then) and left focus on the page body.
  */
  useEffect(() => {
    if (open || !restoreFocus.current) return
    restoreFocus.current = false
    triggerRef.current?.focus()
  }, [open, triggerRef])

  /* Close on Escape (focus goes back to the button) and on a click outside the field */
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      restoreFocus.current = true
      setOpen(false)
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
  }, [open, triggerRef])

  const toggle = () => {
    if (open) {
      setOpen(false)
      return
    }
    /* Earliest bookable day is tomorrow; the API applies the exact rules */
    const first = addDays(new Date(), 1)
    const month = startOfMonth(date ?? first)
    setView({ first, last: addDays(first, MAX_DAYS_AHEAD), month })
    availability.load(toMonthKey(month))
    setOpen(true)
  }

  const changeMonth = (month: Date) => {
    setView((v) => (v ? { ...v, month } : v))
    availability.load(toMonthKey(month))
  }

  const shown = view ? availability.month(toMonthKey(view.month)) : undefined
  const dayMonth = date ? availability.month(toMonthKey(date)) : undefined
  const daySlots = date && dayMonth?.status === 'ready' ? dayMonth.days[toDateKey(date)] ?? [] : []
  /* The chosen time stays listed even while its month reloads, so the select keeps showing it */
  const timeOptions = time && !daySlots.includes(time) ? [time, ...daySlots] : daySlots

  const failed = shown?.status === 'error'
  const empty = shown?.status === 'ready' && Object.keys(shown.days).length === 0
  const nextMonth = view && new Date(view.month.getFullYear(), view.month.getMonth() + 1, 1)
  const note =
    shown?.status === 'loading' ? c.formSlotsLoading
      : failed ? c.formSlotsError
        : empty ? c.formSlotsNone
          : ''

  const dateText = date ? formatDay(date, lang) : c.formDatePlaceholder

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
            aria-invalid={error && !date ? true : undefined}
            aria-describedby={error ? 'booking-slot-error' : undefined}
            /* name = field label + chosen date, e.g. "Date: Wednesday 17 December" */
            aria-labelledby="booking-date-label booking-date-text"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls="booking-date-popover"
            onClick={toggle}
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
              onClick={() => { onDate(undefined); triggerRef.current?.focus() }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>
            </button>
          )}
          {open && view && (
            <div className="date-popover" id="booking-date-popover" role="dialog" aria-label={c.formDateDialog}>
              <Suspense fallback={<div className="date-loading" aria-hidden="true" />}>
                <BookingCalendar
                  lang={lang}
                  label={c.formDateDialog}
                  selected={date}
                  month={view.month}
                  onMonthChange={changeMonth}
                  first={view.first}
                  last={view.last}
                  days={shown?.status === 'ready' ? shown.days : null}
                  onSelect={(d) => {
                    onDate(d)
                    setOpen(false)
                    triggerRef.current?.focus()
                  }}
                />
              </Suspense>
              <p className={`date-note${failed ? ' is-error' : ''}`} role="status" aria-live="polite">{note}</p>
              {empty && nextMonth && nextMonth <= view.last && (
                <div className="date-fallback">
                  <button type="button" className="pill pill-outline" onClick={() => changeMonth(nextMonth)}>{c.formNextMonth}</button>
                </div>
              )}
              {failed && view && (
                <div className="date-fallback">
                  <button type="button" className="pill pill-outline" onClick={() => availability.load(toMonthKey(view.month))}>
                    {c.formRetry}
                  </button>
                  <a className="pill pill-primary" href={whatsappLink(c.waSlots)} target="_blank" rel="noreferrer">
                    {t.hero.ctaSecondary}
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="field">
        <label htmlFor="booking-time">{c.formTime}</label>
        <div className="select-wrap">
          <select
            ref={timeRef}
            id="booking-time"
            name="time"
            required
            disabled={!date}
            aria-invalid={error && !time ? true : undefined}
            aria-describedby={error ? 'booking-slot-error' : undefined}
            value={time}
            onChange={(e) => onTime(e.target.value)}
          >
            <option value="">{c.formTimePlaceholder}</option>
            {timeOptions.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
          </select>
        </div>
      </div>
      {error && <p className="field-error field-wide" id="booking-slot-error">{error}</p>}
    </>
  )
}
