import { useRef, useState } from 'react'
import microneedling from '../../img_beauty/microneedling_result.jpg'
import acne from '../../img_beauty/acne_result.jpg'
import pmRemoval from '../../img_beauty/pm_removal_result.jpg'
import { useI18n } from '../i18n/context'
import { useBooking } from '../booking/context'
import type { Dict } from '../i18n/translations'
import Accent from './Accent'

/*
  Before / after examples. published: false hides a case (no consent or unconfirmed origin).
  facts: fill in only what the client has confirmed; an empty fact is not shown.
*/
type Case = {
  key: keyof Dict['cases']['items']
  src: string
  published: boolean
  facts?: { goal?: string; path?: string; taken?: string }
}

const CASES: Case[] = [
  { key: 'microneedling', src: microneedling, published: true },
  { key: 'acne', src: acne, published: true },
  { key: 'removal', src: pmRemoval, published: true },
]

export default function Cases() {
  const { t } = useI18n()
  const c = t.cases
  const { setTopic } = useBooking()
  const [zoomed, setZoomed] = useState<Case | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)

  const open = (item: Case, button: HTMLButtonElement) => {
    opener.current = button
    setZoomed(item)
    dialog.current?.showModal()
  }

  return (
    <section className="cases section-pad" id="cases" aria-labelledby="cases-title">
      <div className="section-heading" data-reveal>
        <h2 id="cases-title"><Accent lead={c.title} em={c.titleEm} /></h2>
        <p className="section-lead">{c.lead}</p>
      </div>
      <ul className="cases-list">
        {CASES.filter((item) => item.published).map((item) => {
          const text = c.items[item.key]
          const facts = (['goal', 'path', 'taken'] as const).filter((fact) => item.facts?.[fact])
          return (
            <li key={item.key} className="card case" data-reveal>
              <button type="button" className="case-photo" aria-label={`${c.zoom}: ${text.title}`} onClick={(e) => open(item, e.currentTarget)}>
                <img src={item.src} alt={text.alt} loading="lazy" />
              </button>
              <h3>{text.title}</h3>
              {facts.length > 0 && (
                <dl className="case-facts">
                  {facts.map((fact) => <div key={fact}><dt>{c[fact]}</dt><dd>{item.facts?.[fact]}</dd></div>)}
                </dl>
              )}
              {text.note && <p className="case-note">{text.note}</p>}
              <a className="qa-link" href="#booking" onClick={() => setTopic(item.key)}>{c.talk}<span className="pill-arrow" aria-hidden="true">→</span></a>
            </li>
          )
        })}
      </ul>
      {/* Native dialog: Esc closes it; focus goes back to the photo that opened it */}
      <dialog ref={dialog} className="case-zoom" aria-label={zoomed ? c.items[zoomed.key].title : undefined} onClose={() => opener.current?.focus()}>
        <button type="button" className="pill pill-outline" onClick={() => dialog.current?.close()}>{c.close}</button>
        {zoomed && <img src={zoomed.src} alt={c.items[zoomed.key].alt} />}
      </dialog>
    </section>
  )
}
