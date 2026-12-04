import { useEffect, useRef, useState, type PointerEvent } from 'react'
import permanentMakeup from '../../img_beauty/permanent_makeup.jpg'
import skinCare from '../../img_beauty/skin_care.jpg'
import microneedling from '../../img_beauty/microneedling.jpg'
import visage from '../../img_beauty/visaj2.jpg'
import { useI18n } from '../i18n/context'
import Accent from './Accent'
import { useBooking } from '../booking/context'

/* Фото в тому ж порядку, що й services.items у translations.ts; position — яку частину кадру показувати */
const photos = [
  { src: permanentMakeup, position: 'center 35%' },
  { src: skinCare, position: 'center 70%' },
  { src: microneedling, position: 'center 45%' },
  { src: visage, position: 'center 60%' },
]

const INTERVAL = 6500
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/*
  «Результати, які говорять»: ліворуч фото, праворуч темна панель зі списком послуг.
  Фото й активний пункт змінюються самі (синхронно); наведення/фокус на пункт показує його фото.
  Клік по пункту — перехід до форми запису з уже вибраною послугою.
*/
export default function Results() {
  const { t } = useI18n()
  const p = t.portfolio
  const items = t.services.items
  const count = items.length
  const { setService } = useBooking()

  const [active, setActive] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [autoplay] = useState(() => !reducedMotion())
  const swipeStart = useRef<number | null>(null)

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  const paused = !autoplay || hovered || focused || hidden
  useEffect(() => {
    if (paused || count < 2) return
    const id = window.setTimeout(() => setActive((a) => (a + 1) % count), INTERVAL)
    return () => window.clearTimeout(id)
  }, [active, paused, count])

  /* Свайп по фото на сенсорних екранах */
  const onPointerDown = (e: PointerEvent) => { swipeStart.current = e.clientX }
  const onPointerUp = (e: PointerEvent) => {
    if (swipeStart.current === null) return
    const dx = e.clientX - swipeStart.current
    swipeStart.current = null
    if (Math.abs(dx) > 45) setActive((a) => (a + (dx < 0 ? 1 : -1) + count) % count)
  }

  return (
    <section className="results section-pad" id="services">
      <div className="section-heading" data-reveal>
        <h2><Accent lead={p.title} em={p.titleEm} /></h2>
        <p className="section-lead">{p.lead}</p>
      </div>

      <div
        className="results-stage"
        data-reveal
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false) }}
      >
        <div
          className="results-media"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => { swipeStart.current = null }}
        >
          {items.map((item, i) => (
            <figure className={`results-shot${i === active ? ' is-active' : ''}`} key={i} aria-hidden={i !== active}>
              {/* розмита кольорова тінь із самого фото */}
              <img className="results-glow" src={photos[i].src} alt="" style={{ objectPosition: photos[i].position }} />
              <span className="results-frame">
                <img src={photos[i].src} alt={item.alt} loading={i === 0 ? 'eager' : 'lazy'} style={{ objectPosition: photos[i].position }} />
              </span>
            </figure>
          ))}
        </div>

        <div className="results-panel">
          <ul className="results-list" aria-label={p.listLabel}>
            {items.map((item, i) => {
              const isActive = i === active
              return (
                <li key={i} className={isActive ? 'is-active' : undefined}>
                  <a
                    className="results-item"
                    href="#booking"
                    aria-current={isActive ? 'true' : undefined}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setService(i)}
                  >
                    <span className="results-name">{item.title}</span>
                    <span className="results-detail">
                      <span className="results-detail-inner">
                        <span className="results-text">{item.text}</span>
                        <span className="results-meta">
                          <span>{item.time}</span>
                          <span className="results-book">{t.services.book}<span className="pill-arrow" aria-hidden="true">→</span></span>
                        </span>
                      </span>
                    </span>
                    {isActive && !paused && (
                      <span className="results-progress" key={active} style={{ animationDuration: `${INTERVAL}ms` }} aria-hidden="true" />
                    )}
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
