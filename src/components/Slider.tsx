import { useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { fill, useI18n } from '../i18n/context'

type SliderProps<T> = {
  items: T[]
  renderSlide: (item: T, index: number) => ReactNode
  label: string
  className?: string
}

type Dir = 'next' | 'prev'

/*
  Slideshow without libraries. Slides share one grid cell, so the height is that of the tallest one.
  Each slide gets data-pos (0 = current, 1 = next, ...) for layouts such as the card deck.
  Arrows, segments, ← → keys, swipe; it never moves by itself. A single slide gets no controls.
*/
export default function Slider<T>({ items, renderSlide, label, className = '' }: SliderProps<T>) {
  const { t } = useI18n()
  const count = items.length
  const [state, setState] = useState<{ index: number; prev: number; dir: Dir }>({ index: 0, prev: -1, dir: 'next' })
  const swipeStart = useRef<number | null>(null)
  const swiped = useRef(false)

  /* A segment to the right means forward, to the left means back */
  const go = (index: number) => setState((s) => (index === s.index ? s : { index, prev: s.index, dir: index > s.index ? 'next' : 'prev' }))
  const step = (delta: number) => setState((s) => ({ index: (s.index + delta + count) % count, prev: s.index, dir: delta > 0 ? 'next' : 'prev' }))

  const onKeyDown = (e: KeyboardEvent) => {
    if (count < 2) return
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
  }
  const onPointerDown = (e: PointerEvent) => {
    swipeStart.current = e.clientX
    swiped.current = false
  }
  const onPointerUp = (e: PointerEvent) => {
    if (swipeStart.current === null) return
    const dx = e.clientX - swipeStart.current
    swipeStart.current = null
    if (count < 2 || Math.abs(dx) <= 45) return
    swiped.current = true
    step(dx < 0 ? 1 : -1)
  }
  /* A swipe that ends over a button or a link must not also press it */
  const onClickCapture = (e: MouseEvent) => {
    if (!swiped.current) return
    swiped.current = false
    e.preventDefault()
    e.stopPropagation()
  }

  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <div
      className={`slider ${className} dir-${state.dir}${state.prev >= 0 ? ' is-moved' : ''}`}
      role="region"
      aria-roledescription={t.slider.carousel}
      aria-label={label}
      onKeyDown={onKeyDown}
    >
      <div className="slider-track" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { swipeStart.current = null }} onClickCapture={onClickCapture}>
        {items.map((item, i) => {
          const active = i === state.index
          const pos = (i - state.index + count) % count
          return (
            <div
              key={i}
              className={`slider-slide${active ? ' is-active' : ''}${i === state.prev ? ' is-leaving' : ''}`}
              data-pos={pos}
              style={{ '--pos': pos } as CSSProperties}
              role="group"
              aria-roledescription="slide"
              aria-label={fill(t.slider.slideOf, { n: i + 1, total: count })}
              aria-hidden={!active}
              inert={!active}
            >
              {renderSlide(item, i)}
            </div>
          )
        })}
      </div>

      {count > 1 && <div className="slider-controls">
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
            />
          ))}
        </div>
        <div className="slider-arrows">
          <button type="button" className="round-btn" aria-label={t.slider.prev} onClick={() => step(-1)}>‹</button>
          <button type="button" className="round-btn" aria-label={t.slider.next} onClick={() => step(1)}>›</button>
        </div>
      </div>}
    </div>
  )
}
