import { useI18n } from '../i18n/context'
import Accent from './Accent'
import ConsultationPrice from './ConsultationPrice'

/* "Prices and times": the consultation first, apart from the treatments */
export default function Prices() {
  const { t } = useI18n()
  const p = t.prices
  return (
    <section className="prices section-pad" id="prices" aria-labelledby="prices-title">
      <h2 id="prices-title" data-reveal><Accent lead={p.title} em={p.titleEm} /></h2>
      <div className="prices-grid" data-reveal>
        <div className="card prices-first"><ConsultationPrice /></div>
        <div className="prices-treatments">
          <dl>
            {p.rows.map((row, i) => (
              <div key={i}><dt>{row.name}</dt><dd>{row.value}</dd></div>
            ))}
          </dl>
          <p>{p.note}</p>
        </div>
      </div>
    </section>
  )
}
