import { useI18n } from '../i18n/context'
import { useBooking, type ServiceKey } from '../booking/context'
import Accent from './Accent'

/* The treatment each question leads to, in the order of needs.items */
const TARGETS: ServiceKey[] = ['skincare', 'skincare', 'pmu', 'acne', 'body']

/* "Where would you like to start?": questions for someone who does not know the treatment names.
   The shared details name keeps only one answer open */
export default function Needs() {
  const { t } = useI18n()
  const n = t.needs
  const { goToService } = useBooking()
  const title = (key: ServiceKey) => t.services.items.find((item) => item.key === key)!.title

  return (
    <section className="needs section-pad" id="needs" aria-labelledby="needs-title">
      <div data-reveal>
        <h2 id="needs-title"><Accent lead={n.title} em={n.titleEm} /></h2>
        <p className="section-lead">{n.lead}</p>
      </div>
      <div className="qa" data-reveal>
        {n.items.map((item, i) => (
          <details key={i} name="needs" open={i === 0}>
            <summary>{item.question}</summary>
            <div className="qa-body">
              {item.answer.includes('\n')
                ? <ol>{item.answer.split('\n').map((step, j) => <li key={j}>{step}</li>)}</ol>
                : <p>{item.answer}</p>}
              <a className="qa-link" href="#services" onClick={(e) => { e.preventDefault(); goToService(TARGETS[i]) }}>
                {n.discover} · {title(TARGETS[i])}<span className="pill-arrow" aria-hidden="true">→</span>
              </a>
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
