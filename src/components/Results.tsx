import { useI18n } from '../i18n/context'
import Accent from './Accent'
import Photo from './Photo'
import { useBooking } from '../booking/context'
import { photos, type PhotoName } from '../photos'
import type { ServiceKey } from '../booking/context'

/*
  Photos by service key; position = which part of the frame the arch shows.
  In collages "before" is on top and "after" below; body is already 4:5, nothing is cut.
*/
const shots: Record<ServiceKey, { name: PhotoName; position: string }> = {
  skincare: { name: 'skincare', position: 'center 70%' },
  pmu: { name: 'pmu', position: 'center 0%' },
  microneedling: { name: 'microneedling-device', position: 'center 50%' },
  acne: { name: 'acne', position: 'center 50%' },
  body: { name: 'body', position: 'center 50%' },
  removal: { name: 'remover', position: 'center 50%' },
}

/* Drawn width: the arch is up to 416x520 and the photo covers it; inside the open row it is up to 420px tall */
const archSizes = (name: PhotoName) => `${Math.round(Math.max(416, 520 * photos[name].width / photos[name].height))}px`
const inlineSizes = (name: PhotoName) => `min(80vw, ${Math.round(420 * photos[name].width / photos[name].height)}px)`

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
            const shot = shots[item.key]
            return (
              <figure className={`results-shot${isActive ? ' is-active' : ''}`} key={item.key} aria-hidden={!isActive}>
                {/* soft colour shadow taken from the photo itself */}
                <img className="results-glow" src={photos[shot.name].small} alt="" loading="lazy" style={{ objectPosition: shot.position }} />
                <span className="results-frame">
                  <Photo name={shot.name} alt={item.alt} sizes={archSizes(shot.name)} style={{ objectPosition: shot.position }} />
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
                      {isActive && <Photo className="results-inline" name={shots[item.key].name} alt={item.alt} sizes={inlineSizes(shots[item.key].name)} />}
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
