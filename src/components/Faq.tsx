import { useI18n } from '../i18n/context'
import { whatsappLink } from '../i18n/translations'
import Accent from './Accent'

/* Frequent questions: several answers can be open at once */
export default function Faq() {
  const { t } = useI18n()
  const f = t.faq
  return (
    <section className="faq section-pad" id="faq" aria-labelledby="faq-title">
      <div className="faq-head" data-reveal>
        <h2 id="faq-title"><Accent lead={f.title} em={f.titleEm} /></h2>
        <a className="pill pill-outline" href={whatsappLink(t.contact.waAdvice)} target="_blank" rel="noreferrer">{t.hero.ctaSecondary}</a>
      </div>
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
