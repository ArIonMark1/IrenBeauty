import { useI18n } from '../i18n/context'
import { useBooking } from '../booking/context'
import type { Topic } from '../booking/api'
import Accent from './Accent'

/* Where each question leads, in the order of needs.items: a treatment in "services", the form, or the prices */
const TARGETS: (Exclude<Topic, 'general'> | 'advice' | 'prices')[] = ['skincare', 'acne', 'skincare', 'pmu', 'advice', 'prices']

/* "Where would you like to start?": questions for someone who does not know the treatment names */
export default function Needs() {
  const { t } = useI18n()
  const n = t.needs
  const { setTopic, showService } = useBooking()

  const link = (target: (typeof TARGETS)[number]) => {
    if (target === 'advice') return { href: '#booking', label: n.advice, onClick: () => setTopic('general') }
    if (target === 'prices') return { href: '#prices', label: n.prices, onClick: undefined }
    return { href: '#services', label: n.discover, onClick: () => showService(target) }
  }

  return (
    <section className="needs section-pad" id="needs" aria-labelledby="needs-title">
      <div data-reveal>
        <h2 id="needs-title"><Accent lead={n.title} em={n.titleEm} /></h2>
        <p className="section-lead">{n.lead}</p>
      </div>
      <div className="qa" data-reveal>
        {n.items.map((item, i) => {
          const { label, ...action } = link(TARGETS[i])
          return (
            <details key={i} open={i === 0}>
              <summary>{item.question}</summary>
              <div className="qa-body">
                <p>{item.answer}</p>
                <a className="qa-link" {...action}>{label}<span className="pill-arrow" aria-hidden="true">→</span></a>
              </div>
            </details>
          )
        })}
      </div>
    </section>
  )
}
