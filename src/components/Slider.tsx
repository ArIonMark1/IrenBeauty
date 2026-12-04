import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { fill, useI18n } from '../i18n/context'

type SliderProps<T> = {
  items: T[]
  renderSlide: (item: T, index: number, current: number) => ReactNode
  label: string
  className?: string
  interval?: number
  autoplay?: boolean
  /* fade: м'яка зміна; flip: сторінка перегортається, як у книжці */
  effect?: 'fade' | 'flip'
  /* стрілки «назад / вперед» поруч із поділками */
  arrows?: boolean
}

type Dir = 'next' | 'prev'

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/*
  Слайдшоу без бібліотек: слайди лежать в одній клітинці сітки (висота = найвищий слайд),
  активний плавно проявляється (opacity + scale + blur), попередній м'яко згасає.
  Стрілки, крапки, клавіші ← →, свайп, автопрогортання з паузою при наведенні/фокусі/прихованій вкладці.
*/
export default function Slider<T>({ items, renderSlide, label, className = '', interval = 6500, autoplay: autoplayProp = true, effect = 'fade', arrows = true }: SliderProps<T>) {
  const { t } = useI18n()
  const count = items.length
  const [state, setState] = useState<{ index: number; prev: number; dir: Dir }>({ index: 0, prev: -1, dir: 'next' })
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [autoplay] = useState(() => autoplayProp && !reducedMotion())
  const swipeStart = useRef<number | null>(null)

  /* Напрямок для анімації перегортання: до поділки правіше — вперед, лівіше — назад */
  const go = (target: number) => setState((s) => {
    const index = (target + count) % count
    return index === s.index ? s : { index, prev: s.index, dir: index > s.index ? 'next' : 'prev' }
  })
  const step = (delta: number) => setState((s) => ({ index: (s.index + delta + count) % count, prev: s.index, dir: delta > 0 ? 'next' : 'prev' }))

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  const paused = !autoplay || hovered || focused || hidden
  useEffect(() => {
    if (paused || count < 2) return
    const id = window.setTimeout(() => setState((s) => ({ index: (s.index + 1) % count, prev: s.index, dir: 'next' })), interval)
    return () => window.clearTimeout(id)
  }, [state.index, paused, count, interval])

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
  }
  const onPointerDown = (e: PointerEvent) => { swipeStart.current = e.clientX }
  const onPointerUp = (e: PointerEvent) => {
    if (swipeStart.current === null) return
    const dx = e.clientX - swipeStart.current
    swipeStart.current = null
    if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1)
  }

  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <div
      className={`slider ${className}${effect === 'flip' ? ' slider-flip' : ''} dir-${state.dir}${state.prev >= 0 ? ' is-moved' : ''}`}
      role="region"
      aria-roledescription={t.slider.carousel}
      aria-label={label}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false) }}
    >
      <div className="slider-track" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { swipeStart.current = null }}>
        {items.map((item, i) => {
          const active = i === state.index
          return (
            <div
              key={i}
              className={`slider-slide${active ? ' is-active' : ''}${i === state.prev ? ' is-leaving' : ''}`}
              role="group"
              aria-roledescription="slide"
              aria-label={fill(t.slider.slideOf, { n: i + 1, total: count })}
              aria-hidden={!active}
              inert={!active}
            >
              {renderSlide(item, i, state.index)}
            </div>
          )
        })}
      </div>

      <div className="slider-controls">
        <span className="slider-counter" aria-live="polite" aria-atomic="true">
          <b>{pad(state.index + 1)}</b> / {pad(count)}
        </span>
        <div className="slider-dots">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              className={`slider-dot${i === state.index ? ' is-active' : ''}`}
              aria-label={fill(t.slider.goTo, { n: i + 1 })}
              aria-current={i === state.index}
              onClick={() => go(i)}
            >
              {i === state.index && !paused && <span className="slider-dot-progress" style={{ animationDuration: `${interval}ms` }} key={state.index} />}
            </button>
          ))}
        </div>
        {arrows && (
          <div className="slider-arrows">
            <button type="button" className="round-btn" aria-label={t.slider.prev} onClick={() => step(-1)}>←</button>
            <button type="button" className="round-btn" aria-label={t.slider.next} onClick={() => step(1)}>→</button>
          </div>
        )}
      </div>
    </div>
  )
}
