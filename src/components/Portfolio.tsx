import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import goldSprig from '../assets/gold-sprig.svg'
import goldSprig2 from '../assets/gold-sprig-2.svg'
import bgVideo from '../assets/eyebrow_tatoo.mp4'
import { fill, useI18n } from '../i18n/context'
import Accent from './Accent'
import LoopVideo, { type Segment } from './LoopVideo'
import GoldDust from './reels/GoldDust'

/* ID Reels з Instagram у тому ж порядку, що й portfolio.reels у translations.ts.
   Посилання 1 і 4 однакові: так було в початковому списку. */
const reelIds = ['DcLvyG_ovYh', 'Dc6js1TR4Il', 'DdCWK82oLSx', 'DcLvyG_ovYh', 'DeaDdPro1Ki', 'Ddv2s7mo8rF', 'DfCOroCIGj5']

/* Наскільки треба потягнути (частка ширини картки), щоб перейти до сусідньої */
const SWIPE_THRESHOLD = 0.18
/* Скільки карток видно з кожного боку від центральної */
const VISIBLE_SIDE = 2

/* Фон: татуаж брів, сповільнено й по колу з перехресним згасанням.
   Ролик — запис екрана: до 2,0 с і після 9,7 с у кадрі панель задач Windows, тому грає лише чистий шматок */
const BG_SEGMENTS: readonly Segment[] = [[2.2, 9.5]]
const BG_RATE = 0.7
/* Тривалість перехресного згасання між повтореннями; має збігатися з transition у .reels-video (App.css) */
const BG_FADE = 2

/* Розмиті золоті гілочки по краях секції (положення, розмір і розмиття в App.css).
   Два різні малюнки гілочки чергуються, щоб сусідні не були однаковими */
const LEAVES = [
  { cls: 'leaf-tl', src: goldSprig },
  { cls: 'leaf-tr', src: goldSprig2 },
  { cls: 'leaf-ml', src: goldSprig2 },
  { cls: 'leaf-br', src: goldSprig },
]
/* Скляні бульбашки: мала біля заголовка, середня справа зверху, велика зліва знизу */
const BUBBLES = ['bubble-s', 'bubble-m', 'bubble-l']

/*
  Положення картки за її відстанню від центру (off, у картках, може бути дробовим під час перетягування):
  поворот росте до 28° на першій сусідній і далі не збільшується, глибина росте на 120px за картку,
  зсув уздовж осі: перша сусідня майже впритул до центральної, далі щільніше, як колода.
  На телефоні CSS стискає зсув і глибину через --spread / --depth.
*/
const placement = (off: number) => {
  const abs = Math.abs(off)
  const sign = Math.sign(off)
  const x = abs <= 1 ? abs * 92 : 92 + (abs - 1) * 62
  return {
    '--x': `${sign * x}%`,
    '--z': `${-abs * 120}px`,
    '--rot': `${-sign * Math.min(abs, 1) * 28}deg`,
    zIndex: 100 - Math.round(abs * 10),
  } as CSSProperties
}

/* Шеврон для круглих стрілок; dir = -1 вліво, 1 вправо */
const Chevron = ({ dir }: { dir: -1 | 1 }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    <path d={dir < 0 ? 'M14.5 5.5 8 12l6.5 6.5' : 'M9.5 5.5 16 12l-6.5 6.5'} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/*
  «Процедури на відео» за прикладом замовниці: на фоні йде процедура (ч/б відео під винною вуаллю),
  по краях розмите золоте листя, скляні бульбашки й золотий пил (GoldDust). Променів немає.
  Coverflow як у Swiper (effect-coverflow): центральна картка дивиться прямо, у золотій рамці зі світінням,
  бічні в скляних рамках повернуті на 28°, відсунуті вглиб і злегка розмиті.
  Гортання: перетягування мишею/пальцем (картки їдуть слідом за рукою), клік по бічній,
  стрілки ‹ ›, сегменти лінії прогресу, клавіші ← →.
*/
export default function Portfolio() {
  const { t } = useI18n()
  const p = t.portfolio
  const reels = p.reels.map((reel, i) => ({ ...reel, id: reelIds[i] }))
  const count = reels.length

  const [active, setActive] = useState(() => Math.floor(count / 2))
  const [drag, setDrag] = useState(0) /* зсув під час перетягування, у ширинах картки */
  const [dragging, setDragging] = useState(false)
  const start = useRef<{ x: number; width: number; moved: boolean } | null>(null)
  const justDragged = useRef(false)
  const dragRef = useRef(0)
  const coverflowRef = useRef<HTMLDivElement>(null)
  /* Плеєри Instagram (сторонні запити й скрипти) монтуються лише коли секція наближається до екрана */
  const [embedsOn, setEmbedsOn] = useState(false)

  useEffect(() => {
    const el = coverflowRef.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setEmbedsOn(true)
        observer.disconnect()
      }
    }, { rootMargin: '600px' })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const go = (i: number) => setActive(Math.max(0, Math.min(count - 1, i)))

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const card = e.currentTarget.querySelector<HTMLElement>('.cf-slide')
    start.current = { x: e.clientX, width: card?.offsetWidth || 300, moved: false }
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current
    if (!s) return
    const dx = e.clientX - s.x
    if (!s.moved && Math.abs(dx) > 6) {
      s.moved = true
      setDragging(true)
      try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* вказівник уже відпущено */ }
    }
    if (s.moved) {
      /* на краях опір, як у Swiper: тягнеться вдвічі слабше */
      let d = -dx / s.width
      if (active + d < 0 || active + d > count - 1) d /= 2.5
      dragRef.current = d
      setDrag(d)
    }
  }
  const finish = () => {
    const s = start.current
    start.current = null
    if (!s?.moved) return
    justDragged.current = true
    window.setTimeout(() => { justDragged.current = false }, 0)
    setDragging(false)
    const d = dragRef.current
    const steps = Math.abs(d) < SWIPE_THRESHOLD ? 0 : Math.sign(d) * Math.max(1, Math.round(Math.abs(d)))
    go(active + steps)
    dragRef.current = 0
    setDrag(0)
  }
  /* клік після перетягування не повинен перемикати картку */
  const onClickCapture = (e: MouseEvent) => {
    if (justDragged.current) { e.preventDefault(); e.stopPropagation() }
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1) }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1) }
  }

  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <section className="portfolio section-pad" id="portfolio" aria-labelledby="reels-title">
      {/* Фон: відео процедури → винний тон (blend color) → вуаль; над ними листя, бульбашки й пил */}
      <LoopVideo src={bgVideo} className="reels-media" videoClassName="reels-video" segments={BG_SEGMENTS} rate={BG_RATE} fade={BG_FADE} />
      <span className="reels-tint" aria-hidden="true" />
      <span className="reels-veil" aria-hidden="true" />
      <div className="reels-decor" aria-hidden="true">
        {LEAVES.map(({ cls, src }) => <img key={cls} className={`reels-leaf ${cls}`} src={src} alt="" draggable={false} />)}
        {BUBBLES.map((cls) => <span key={cls} className={`bubble ${cls}`} />)}
        <GoldDust className="reels-dust" />
      </div>
      <div className="reels-heading" data-reveal>
        <h2 id="reels-title"><Accent lead={p.reelsTitle} em={p.reelsTitleEm} /></h2>
        <p>{p.reelsNote}</p>
      </div>

      <div
        ref={coverflowRef}
        className="coverflow"
        data-reveal
        role="region"
        aria-roledescription={t.slider.carousel}
        aria-label={`${p.reelsTitle} ${p.reelsTitleEm}`}
        onKeyDown={onKeyDown}
      >
        <div
          className={`cf-track${dragging ? ' is-dragging' : ''}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finish}
          onPointerCancel={finish}
          onClickCapture={onClickCapture}
        >
          {reels.map((reel, i) => {
            const off = i - active - drag
            const abs = Math.abs(off)
            const isActive = i === active
            /* Плеєри Instagram вантажимо лише для центральної та сусідніх карток і лише коли секція близько до екрана */
            const near = embedsOn && Math.abs(i - active) <= 1
            const style = { ...placement(off), '--abs': abs, opacity: abs > VISIBLE_SIDE + 0.5 ? 0 : 1 } as CSSProperties
            return (
              <div
                key={`${reel.id}-${i}`}
                className={`cf-slide${isActive ? ' is-active' : ''}`}
                style={style}
                role="group"
                aria-roledescription="slide"
                aria-label={fill(t.slider.slideOf, { n: i + 1, total: count })}
                aria-hidden={!isActive}
              >
                <figure className="reel" inert={!isActive}>
                  <div className="reel-card">
                    <span className="reel-chip">{reel.category}</span>
                    <div className="reel-frame">
                      {/* Заглушка з пульсуючою кнопкою видна, поки вантажиться плеєр */}
                      <span className="reel-placeholder" aria-hidden="true"><span className="reel-play">▶</span></span>
                      {near && (
                        <iframe
                          src={`https://www.instagram.com/reel/${reel.id}/embed/`}
                          title={`${reel.title}, Instagram`}
                          loading="lazy"
                          scrolling="no"
                          allow="autoplay; encrypted-media; picture-in-picture"
                          allowFullScreen
                        />
                      )}
                    </div>
                    {/* підпис усередині скляної рамки видно лише на бічних картках */}
                    <span className="reel-card-label" aria-hidden="true">{reel.category}</span>
                    {/* тінь бічних карток: густішає з відстанню від центру */}
                    <span className="cf-shade" style={{ opacity: Math.min(abs, 1) }} aria-hidden="true" />
                  </div>
                  <figcaption>
                    <a href={`https://www.instagram.com/reel/${reel.id}/`} target="_blank" rel="noreferrer">
                      {reel.title} <span aria-hidden="true">↗</span>
                    </a>
                    <small>{p.openInstagram}</small>
                  </figcaption>
                </figure>
                {/* бічна картка неактивна (inert), тож клік по ній ловить прозора кнопка поверх */}
                {!isActive && (
                  <button type="button" tabIndex={-1} className="cf-hit" aria-label={fill(t.slider.goTo, { n: i + 1 })} onClick={() => go(i)} />
                )}
              </div>
            )
          })}
        </div>

        {/* ‹  01 / 07  ━━━━───  ›: лінія прогресу складена з кнопок-сегментів, по одній на картку */}
        <div className="reels-controls">
          <button type="button" className="round-btn reels-arrow" aria-label={t.slider.prev} onClick={() => go(active - 1)} disabled={active === 0}>
            <Chevron dir={-1} />
          </button>
          <span className="reels-counter" aria-live="polite" aria-atomic="true">
            <b>{pad(active + 1)}</b> / {pad(count)}
          </span>
          <div className="reels-progress">
            {reels.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`reels-seg${i <= active ? ' is-filled' : ''}`}
                aria-label={fill(t.slider.goTo, { n: i + 1 })}
                aria-current={i === active}
                onClick={() => go(i)}
              />
            ))}
          </div>
          <button type="button" className="round-btn reels-arrow" aria-label={t.slider.next} onClick={() => go(active + 1)} disabled={active === count - 1}>
            <Chevron dir={1} />
          </button>
        </div>
      </div>
    </section>
  )
}
