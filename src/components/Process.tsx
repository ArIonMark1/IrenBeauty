import { useI18n } from '../i18n/context'
import Accent from './Accent'
import Prices from './Prices'

/* «Перша консультація»: три кроки по черзі, тому тут нумерація доречна; під ними ціна й запит */
export default function Process() {
  const { t } = useI18n()
  const p = t.process
  return (
    <section className="process section-pad" id="process" aria-labelledby="process-title">
      <div className="process-head" data-reveal>
        <h2 id="process-title"><Accent lead={p.title} em={p.titleEm} /></h2>
      </div>
      <ol className="process-steps">
        {p.steps.map((step, i) => (
          <li key={i} className="card lift" data-reveal>
            <span className="process-num" aria-hidden="true">{i + 1}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
      <Prices />
      <div className="process-cta">
        <a className="pill pill-primary" href="#booking">{p.cta}<span className="pill-arrow" aria-hidden="true">→</span></a>
      </div>
    </section>
  )
}
