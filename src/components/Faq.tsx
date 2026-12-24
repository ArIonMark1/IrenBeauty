import { useI18n } from '../i18n/context'
import Accent from './Accent'

/* Frequent questions: several answers can be open at once */
export default function Faq() {
  const { t } = useI18n()
  const f = t.faq
  return (
    <section className="faq section-pad" id="faq" aria-labelledby="faq-title">
      <h2 id="faq-title" data-reveal><Accent lead={f.title} em={f.titleEm} /></h2>
      <div className="qa" data-reveal>
        {f.items.map((item, i) => (
          <details key={i}>
            <summary>{item.question}</summary>
            <div className="qa-body"><p>{item.answer}</p></div>
          </details>
        ))}
      </div>
    </section>
  )
}
