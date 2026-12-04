import { useEffect, useRef, useState } from 'react'

export type Segment = readonly [start: number, end: number]

type Props = {
  src: string
  /** клас обгортки (вона ж стежить, чи блок на екрані) */
  className?: string
  /** клас обох <video>; активному додається is-on */
  videoClassName?: string
  /** уривки [початок, кінець] у секундах, що грають по черзі; без них грає весь ролик.
      Передавати сталий масив (оголошений поза компонентом), інакше цикл перезапускатиметься. */
  segments?: readonly Segment[]
  /** швидкість відтворення */
  rate?: number
  /** скільки секунд триває перехресне згасання; має збігатися з transition у CSS */
  fade?: number
}

/*
  Фонове відео з плавним циклом: два однакові <video> по черзі. За fade секунд до кінця
  поточного уривка друге стартує з початку наступного і перехресно проявляється,
  тож стику «кінець → початок» не видно. Грає лише коли обгортку видно;
  при «зменшеному русі» лишається перший кадр першого уривка.
*/
export default function LoopVideo({ src, className, videoClassName = '', segments, rate = 1, fade = 1.4 }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const videoA = useRef<HTMLVideoElement>(null)
  const videoB = useRef<HTMLVideoElement>(null)
  const [ready, setReady] = useState(false)
  const [on, setOn] = useState(0)

  useEffect(() => {
    const a = videoA.current
    const b = videoB.current
    const root = rootRef.current
    if (!a || !b || !root) return
    const vids = [a, b]
    const count = segments?.length || 1
    const startOf = (i: number) => segments?.[i]?.[0] ?? 0
    const endOf = (i: number, v: HTMLVideoElement) => segments?.[i]?.[1] ?? v.duration
    vids.forEach((v) => {
      v.pause()
      v.defaultPlaybackRate = rate
      v.playbackRate = rate
    })
    a.currentTime = startOf(0)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let active = 0
    let seg = 0
    let frame = 0
    let switching = false
    let timer = 0
    const tick = () => {
      const cur = vids[active]
      /* браузер може сам призупинити фонове відео: відновлюємо */
      if (!switching && cur.paused && !cur.ended && document.visibilityState === 'visible') cur.play().catch(() => {})
      const end = endOf(seg, cur)
      if (!switching && end && (cur.ended || (end - cur.currentTime) / rate <= fade)) {
        switching = true
        const nextIndex = 1 - active
        const next = vids[nextIndex]
        seg = (seg + 1) % count
        next.currentTime = startOf(seg)
        next.playbackRate = rate
        next.play().catch(() => {})
        active = nextIndex
        setOn(nextIndex)
        timer = window.setTimeout(() => { cur.pause(); switching = false }, fade * 1000 + 150)
      }
      frame = requestAnimationFrame(tick)
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        vids[active].play().catch(() => {})
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(tick)
      } else {
        cancelAnimationFrame(frame)
        vids.forEach((v) => v.pause())
      }
    }, { threshold: 0.05 })
    observer.observe(root)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      clearTimeout(timer)
    }
  }, [segments, rate, fade])

  return (
    <div className={className} ref={rootRef} aria-hidden="true">
      <video
        ref={videoA}
        className={`${videoClassName}${ready && on === 0 ? ' is-on' : ''}`}
        src={src}
        muted
        playsInline
        preload="auto"
        onCanPlay={() => setReady(true)}
      />
      <video
        ref={videoB}
        className={`${videoClassName}${ready && on === 1 ? ' is-on' : ''}`}
        src={src}
        muted
        playsInline
        preload="auto"
      />
    </div>
  )
}
