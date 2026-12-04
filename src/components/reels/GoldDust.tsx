import { useEffect, useRef } from 'react'

/*
  Золотий пил для «Процедур на відео»: <canvas> з частинками, що мерехтять і повільно здіймаються.
  Більшість зібрана у дві хмарки обабіч центральної картки, решта рідко розкидана по полю.
  Світіння намальоване один раз у спрайти (щоб не рахувати shadowBlur щокадру),
  частинки додаються режимом lighter. Малює лише коли блок видно;
  при «зменшеному русі» лишається один нерухомий кадр.
*/

type Particle = {
  hx: number; hy: number   /* дім частинки, частки ширини й висоти */
  size: number             /* розмір спрайта, px */
  alpha: number            /* найбільша яскравість */
  tw: number; ph: number   /* швидкість і фаза мерехтіння */
  vy: number               /* швидкість підйому, px/с */
  span: number             /* на скільки px піднімається за одне «життя» */
  life: number             /* 0..1, де частинка у своєму житті */
  sway: number             /* амплітуда хитання вбік, px */
  star: boolean            /* чотирипроменевий відблиск */
}

const rand = (a: number, b: number) => a + Math.random() * (b - a)
/* нормальний розподіл (Box–Muller), щоб хмарки мали щільне ядро й розріджені краї */
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random())
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

function makeParticles(count: number, narrow: boolean): Particle[] {
  const cloudX = narrow ? 0.06 : 0.15
  return Array.from({ length: count }, (_, i) => {
    const inCloud = i % 5 !== 0
    const side = i % 2 ? 1 : -1
    /* хмарка витягнута по горизонталі й щільніша ближче до каруселі */
    const hx = inCloud ? 0.5 + side * (0.5 - cloudX) + gauss() * (narrow ? 0.05 : 0.07) : Math.random()
    const hy = inCloud ? 0.48 + gauss() * 0.11 : Math.random()
    const star = Math.random() < 0.06
    return {
      hx: clamp01(hx), hy: clamp01(hy),
      size: star ? rand(14, 28) : rand(2, inCloud ? 8 : 6),
      alpha: star ? rand(0.75, 1) : rand(0.45, inCloud ? 1 : 0.75),
      tw: rand(0.8, 2.6), ph: rand(0, Math.PI * 2),
      vy: rand(4, 14), span: rand(40, 130), life: Math.random(),
      sway: rand(2, 9), star,
    }
  })
}

/* спрайт: світле ядро з золотим ореолом; для зірки ще чотири тонкі промені */
function makeSprite(core: string, glow: string, star: boolean) {
  const S = 64
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')
  if (!g) return c
  g.translate(S / 2, S / 2)
  g.shadowColor = glow
  g.shadowBlur = star ? 10 : 14
  g.fillStyle = core
  if (star) {
    g.beginPath()
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2
      g.moveTo(0, 0)
      g.lineTo(Math.cos(a - 0.09) * 6, Math.sin(a - 0.09) * 6)
      g.lineTo(Math.cos(a) * 28, Math.sin(a) * 28)
      g.lineTo(Math.cos(a + 0.09) * 6, Math.sin(a + 0.09) * 6)
    }
    g.closePath()
    g.fill()
  }
  g.beginPath()
  g.arc(0, 0, star ? 4 : 7, 0, Math.PI * 2)
  g.fill()
  return c
}

/* колір із CSS-змінної; якщо canvas його не розуміє, береться запасний */
function cssColor(el: Element, name: string, fallback: string) {
  const value = getComputedStyle(el).getPropertyValue(name).trim()
  if (!value) return fallback
  const probe = document.createElement('canvas').getContext('2d')
  if (!probe) return fallback
  probe.fillStyle = '#010203'
  probe.fillStyle = value
  return probe.fillStyle === '#010203' ? fallback : value
}

export default function GoldDust({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dot = makeSprite(cssColor(canvas, '--gold-light', '#f6e3b4'), cssColor(canvas, '--gold', '#e2b867'), false)
    const star = makeSprite(cssColor(canvas, '--gold-light', '#f6e3b4'), cssColor(canvas, '--gold', '#e2b867'), true)

    let w = 0
    let h = 0
    let particles: Particle[] = []
    let frame = 0
    let last = 0
    let visible = false

    const draw = (time: number) => {
      const dt = last ? Math.min((time - last) / 1000, 0.05) : 0
      last = time
      const t = time / 1000
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (const p of particles) {
        p.life += (p.vy * dt) / p.span
        if (p.life > 1) p.life -= 1
        const fade = Math.sin(Math.PI * p.life)
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * p.tw + p.ph))
        ctx.globalAlpha = p.alpha * fade * twinkle
        const x = p.hx * w + Math.sin(t * 0.6 + p.ph) * p.sway
        const y = p.hy * h + p.span * (0.5 - p.life)
        /* спрайт 64px, ядро в ньому ~1/5 ширини: малюємо втричі більшим за «розмір» частинки, зірку вдвічі */
        const d = p.size * (p.star ? 2 : 3)
        ctx.drawImage(p.star ? star : dot, x - d / 2, y - d / 2, d, d)
      }
      ctx.globalAlpha = 1
    }

    const loop = (time: number) => {
      draw(time)
      frame = requestAnimationFrame(loop)
    }
    const start = () => {
      cancelAnimationFrame(frame)
      last = 0
      if (reduced) draw(0)
      else frame = requestAnimationFrame(loop)
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const narrow = w < 700
      particles = makeParticles(narrow ? 110 : 320, narrow)
      if (reduced || !visible) draw(0)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else cancelAnimationFrame(frame)
    }, { threshold: 0 })
    io.observe(canvas)
    return () => {
      ro.disconnect()
      io.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return <canvas ref={ref} className={className} />
}
