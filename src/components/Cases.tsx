import { useState, type CSSProperties } from 'react'
import microneedling from '../../img_beauty/microneedling_result.jpg'
import acne from '../../img_beauty/acne_result.jpg'
import pmRemoval from '../../img_beauty/pm_removal_result.jpg'
import { useI18n } from '../i18n/context'
import { useBooking } from '../booking/context'
import type { Dict } from '../i18n/translations'
import Accent from './Accent'
import PhotoZoom, { type ZoomedPhoto } from './PhotoZoom'
import Slider from './Slider'

/*
  Before / after examples. published: false hides a case (no consent or unconfirmed origin).
  facts: fill in only what the client has confirmed; an empty fact is not shown.
*/
type Case = {
  key: keyof Dict['cases']['items']
  src: string
  /* width / height of the photo: the frame takes the same shape, so nothing is cropped */
  ratio: number
  published: boolean
  facts?: { goal?: string; path?: string; taken?: string }
}

const CASES: Case[] = [
  { key: 'removal', src: pmRemoval, ratio: 1, published: true },
  { key: 'acne', src: acne, ratio: 1, published: true },
  { key: 'microneedling', src: microneedling, ratio: 4 / 5, published: true },
]

export default function Cases() {
  const { t } = useI18n()
  const c = t.cases
  const { setTopic } = useBooking()
  const [zoomed, setZoomed] = useState<ZoomedPhoto | null>(null)

  return (
    <section className="cases section-pad" id="cases" aria-labelledby="cases-title">
      <div className="section-heading" data-reveal>
        <h2 id="cases-title"><Accent lead={c.title} em={c.titleEm} /></h2>
        <p className="section-lead">{c.lead}</p>
      </div>
      <div className="cases-show" data-reveal>
        <Slider
          label={`${c.title} ${c.titleEm}`}
          items={CASES.filter((item) => item.published)}
          renderSlide={(item) => {
            const text = c.items[item.key]
            const facts = (['goal', 'path', 'taken'] as const).filter((fact) => item.facts?.[fact])
            return (
              <article className="case">
                <div className="case-frame" style={{ '--ratio': item.ratio } as CSSProperties}>
                  <button type="button" className="case-photo" aria-label={`${c.zoom}: ${text.title}`} onClick={(e) => setZoomed({ src: item.src, alt: text.alt, title: text.title, opener: e.currentTarget })}>
                    <img src={item.src} alt={text.alt} loading="lazy" draggable={false} />
                  </button>
                  <div className="case-label">
                    <h3>{text.title}</h3>
                    {facts.length > 0 && (
                      <dl className="case-facts">
                        {facts.map((fact) => <div key={fact}><dt>{c[fact]}</dt><dd>{item.facts?.[fact]}</dd></div>)}
                      </dl>
                    )}
                    {text.note && <p className="case-note">{text.note}</p>}
                    <a className="qa-link" href="#booking" onClick={() => setTopic(item.key)}>{c.talk}<span className="pill-arrow" aria-hidden="true">→</span></a>
                  </div>
                </div>
              </article>
            )
          }}
        />
      </div>
      <PhotoZoom photo={zoomed} onClose={() => setZoomed(null)} />
    </section>
  )
}
