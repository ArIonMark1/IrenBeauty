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
  Photos by service key; position = which part of the frame the arch shows.
  In collages "before" is on top and "after" below; microneedling and body are already 4:5, nothing is cut.
*/
const photos = {
  skincare: { src: skinCare, position: 'center 70%' },
  pmu: { src: permanentBrows, position: 'center 40%' },
  microneedling: { src: microneedling, position: 'center 50%' },
  acne: { src: acne, position: 'center 50%' },
  body: { src: body, position: 'center 50%' },
  removal: { src: pmRemoval, position: 'center 50%' },
}

/*
  Treatments: photo on the left, list on the right. Nothing changes by itself or on hover: a click
  (Enter / Space) opens a row. On narrow screens the whole photo moves inside the open row.
  The open row lives in the booking context, so the questions block and the footer can open one.
*/
export default function Results() {
  const { t } = useI18n()
  const s = t.services
  const { setTopic, openService, showService } = useBooking()

  return (
    <section className="results section-pad" id="services" aria-labelledby="services-title">
      <div className="section-heading" data-reveal>
        <h2 id="services-title"><Accent lead={s.title} em={s.titleEm} /></h2>
        <a className="pill pill-outline" href="#booking" onClick={() => setTopic('general')}>{s.advice}<span className="pill-arrow" aria-hidden="true">→</span></a>
      </div>

      <div className="results-stage" data-reveal>
        <div className="results-media">
          {s.items.map((item) => {
            const isActive = item.key === openService
            const photo = photos[item.key]
            return (
              <figure className={`results-shot${isActive ? ' is-active' : ''}`} key={item.key} aria-hidden={!isActive}>
                {/* soft colour shadow taken from the photo itself */}
                <img className="results-glow" src={photo.src} alt="" loading="lazy" style={{ objectPosition: photo.position }} />
                <span className="results-frame">
                  <img src={photo.src} alt={item.alt} loading="lazy" style={{ objectPosition: photo.position }} />
                </span>
              </figure>
            )
          })}
        </div>

        <div className="results-panel">
          <ul className="results-list" aria-label={s.listLabel}>
            {s.items.map((item) => {
              const isActive = item.key === openService
              return (
                <li key={item.key} className={isActive ? 'is-active' : undefined}>
                  <button type="button" id={`service-${item.key}`} className="results-item" aria-expanded={isActive} onClick={() => showService(item.key)}>
                    <span className="results-name">{item.title}</span>
                  </button>
                  <div className="results-detail" inert={!isActive}>
                    <div className="results-detail-inner">
                      {isActive && <img className="results-inline" src={photos[item.key].src} alt={item.alt} loading="lazy" />}
                      <p className="results-text">{item.text}</p>
                      <details className="results-how">
                        <summary>{s.how}</summary>
                        <p className="results-text">{item.details}</p>
                      </details>
                      <div className="results-meta">
                        <span>{item.time}</span>
                        <a className="results-book" href="#booking" onClick={() => setTopic(item.key)}>
                          {s.book}<span className="pill-arrow" aria-hidden="true">→</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
