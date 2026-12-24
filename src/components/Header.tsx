import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/context'
import LanguageSwitcher from './LanguageSwitcher'

export function Brand({ className = '' }: { className?: string }) {
  const { t } = useI18n()
  return (
    <a className={`brand ${className}`} href="#home" aria-label={t.nav.home}>
      <span className="brand-script">Iren</span>
      <span className="brand-word">Beauty</span>
    </a>
  )
}

const SECTIONS = ['services', 'cases', 'about', 'reviews', 'process', 'faq']

/*
  Шапка: з'являється зверху при завантаженні, стискається й отримує тінь під час прокрутки,
  підсвічує розділ, який зараз на екрані. На планшеті й телефоні меню виїжджає панеллю.
*/
export default function Header() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const close = () => setOpen(false)
  const links: [string, string][] = [
    ['services', t.nav.services],
    ['cases', t.nav.cases],
    ['about', t.nav.about],
    ['reviews', t.nav.reviews],
    ['process', t.nav.process],
    ['faq', t.nav.faq],
  ]

  /* Стиснута шапка після 24px прокрутки */
  useEffect(() => {
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setScrolled(window.scrollY > 24))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  /* Escape closes the open menu and gives focus back to its button */
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggleRef.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  /* Активний пункт меню: розділ, що перетинає середину екрана */
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id) }),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    SECTIONS.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
      <Brand />
      <nav id="main-nav" className="nav" aria-label={t.nav.mainNav}>
        {links.map(([id, text], i) => (
          <a
            key={id}
            href={`#${id}`}
            onClick={close}
            aria-current={active === id ? 'true' : undefined}
            style={{ animationDelay: `${0.25 + i * 0.06}s` }}
          >
            {text}
          </a>
        ))}
      </nav>
      <div className="header-tools">
        <LanguageSwitcher />
        <a className="pill pill-primary header-cta" href="#booking">
          {t.nav.book}<span className="pill-arrow" aria-hidden="true">→</span>
        </a>
        <button
          ref={toggleRef}
          className="menu-toggle"
          type="button"
          aria-label={open ? t.nav.menuClose : t.nav.menuOpen}
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen(!open)}
        >
          <span /><span /><span />
        </button>
      </div>
    </header>
  )
}
