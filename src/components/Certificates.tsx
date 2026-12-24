import { useState, useSyncExternalStore } from 'react'
import pmu from '../assets/certificates/pmu.jpg'
import browArtist from '../assets/certificates/brow-artist.jpg'
import microneedling from '../assets/certificates/microneedling.jpg'
import diamond from '../assets/certificates/diamond.jpg'
import studySpace from '../assets/certificates/study-space.jpg'
import { useI18n } from '../i18n/context'
import type { CertificateKey } from '../i18n/translations'
import Accent from './Accent'
import PhotoZoom, { type ZoomedPhoto } from './PhotoZoom'
import Slider from './Slider'

/* Courses first, then the conference; the one without the artist's name comes last. Real sizes, so the browser knows the shape before the photo loads */
type Certificate = { key: CertificateKey; src: string; width: number; height: number }
const CERTIFICATES: Certificate[] = [
  { key: 'pmu', src: pmu, width: 1280, height: 877 },
  { key: 'browArtist', src: browArtist, width: 1280, height: 877 },
  { key: 'microneedling', src: microneedling, width: 888, height: 1250 },
  { key: 'diamond', src: diamond, width: 888, height: 1250 },
  { key: 'studySpace', src: studySpace, width: 888, height: 1250 },
]

/* Five cards in a row are too narrow below this width, so they become a deck. Keep in step with App.css */
const COMPACT = '(max-width: 980px)'
const subscribe = (notify: () => void) => {
  const media = window.matchMedia(COMPACT)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}
const isCompact = () => window.matchMedia(COMPACT).matches

/*
  "Training and certificates": right after "Hi, I'm Irina", before the client messages.
  Equal cards: the whole document inside a square mat, so wide and tall sheets look the same size.
  Desktop: one row. Up to 980px: the same deck as the client messages.
*/
export default function Certificates() {
  const { t } = useI18n()
  const c = t.certificates
  const [zoomed, setZoomed] = useState<ZoomedPhoto | null>(null)
  const compact = useSyncExternalStore(subscribe, isCompact)

  const card = ({ key, src, width, height }: Certificate) => {
    const { title, by, date, alt } = c.items[key]
    return (
      <>
        <button
          type="button"
          className="cert-photo"
          aria-label={`${t.cases.zoom}: ${title}`}
          onClick={(e) => setZoomed({ src, alt, title, opener: e.currentTarget })}
        >
          <img src={src} alt={alt} width={width} height={height} loading="lazy" draggable={false} />
        </button>
        <h3>{title}</h3>
        <p>{by}</p>
        <p className="cert-date">{date}</p>
      </>
    )
  }

  return (
    <section className="certificates section-pad" id="certificates" aria-labelledby="certificates-title">
      <div className="section-heading" data-reveal>
        <h2 id="certificates-title"><Accent lead={c.title} em={c.titleEm} /></h2>
        <p className="section-lead">{c.lead}</p>
      </div>
      <div data-reveal>
        {compact ? (
          <Slider
            className="deck cert-deck"
            label={`${c.title} ${c.titleEm}`}
            items={CERTIFICATES}
            renderSlide={(item) => <div className="cert-card">{card(item)}</div>}
          />
        ) : (
          <ul className="cert-grid">
            {CERTIFICATES.map((item) => <li key={item.key} className="cert-card">{card(item)}</li>)}
          </ul>
        )}
      </div>
      <PhotoZoom photo={zoomed} onClose={() => setZoomed(null)} />
    </section>
  )
}
