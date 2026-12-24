import { useEffect, useRef, useState, type PointerEvent } from 'react'
import permanentBrows from '../../img_beauty/permanent_brows.jpg'
import skinCare from '../../img_beauty/skin_care.jpg'
import microneedling from '../../img_beauty/microneedling_result.jpg'
import body from '../../img_beauty/body_result.jpg'
import acne from '../../img_beauty/acne_result.jpg'
import pmRemoval from '../../img_beauty/pm_removal_result.jpg'
import { useI18n } from '../i18n/context'
import Accent from './Accent'
import { useBooking } from '../booking/context'

/*
  Фото в тому ж порядку, що й services.items у translations.ts; position — яку частину кадру показувати.
  У колажах «до» зверху, «після» знизу; мікронідлінг і тіло зібрані одразу в пропорції рамки 4:5, тож нічого не обрізається.
*/
const photos = [
  { src: permanentBrows, position: 'center 40%' },
  { src: skinCare, position: 'center 70%' },
  { src: microneedling, position: 'center 50%' },
  { src: body, position: 'center 50%' },
  { src: acne, position: 'center 50%' },
  { src: pmRemoval, position: 'center 50%' },
]

const INTERVAL = 6500
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/*
  «Результати, які говорять»: ліворуч фото, праворуч темна панель зі списком послуг.
  Фото й активний пункт змінюються самі (синхронно), але лише поки блок у полі зору; наведення/фокус на пункт показує його фото.
  Клік (дотик) по пункту лише розкриває його опис; до форми запиту з уже вибраною темою веде
  кнопка «Обговорити на консультації» всередині розкритого пункту. Після першого кліку автозміна зупиняється,
  щоб не закрити опис, який людина читає.
*/
export default function Results() {
  const { t } = useI18n()
  const p = t.portfolio
  const items = t.services.items
  const count = items.length
  const { setTopic } = useBooking()

  const [active, setActive] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [inView, setInView] = useState(false)
  const [autoplay] = useState(() => !reducedMotion())
  const swipeStart = useRef<number | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  /* Автозміна лише тоді, коли блок у полі зору */
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 })
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  const paused = !autoplay || !inView || hovered || focused || hidden || pinned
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
    if (Math.abs(dx) > 45) {
      setPinned(true)
      setActive((a) => (a + (dx < 0 ? 1 : -1) + count) % count)
    }
  }

  return (
    <section className="results section-pad" id="services">
      <div className="section-heading" data-reveal>
        <h2><Accent lead={p.title} em={p.titleEm} /></h2>
        <p className="section-lead">{p.lead}</p>
      </div>

      <div
        ref={stageRef}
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
                  <button
                    type="button"
                    className="results-item"
                    aria-expanded={isActive}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => { setPinned(true); setActive(i) }}
                  >
                    <span className="results-name">{item.title}</span>
                  </button>
                  <div className="results-detail" inert={!isActive}>
                    <div className="results-detail-inner">
                      <p className="results-text">{item.text}</p>
                      <div className="results-meta">
                        <span>{item.time}</span>
                        <a className="results-book" href="#booking" onClick={() => setTopic(item.key)}>
                          {t.services.book}<span className="pill-arrow" aria-hidden="true">→</span>
                        </a>
                      </div>
                    </div>
                  </div>
                  {isActive && !paused && (
                    <span className="results-progress" key={active} style={{ animationDuration: `${INTERVAL}ms` }} aria-hidden="true" />
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
