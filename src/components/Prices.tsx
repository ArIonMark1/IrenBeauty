import { CONSULTATION, PRICE_APPROVED } from '../config/prices'
import { fill, useI18n } from '../i18n/context'
import { whatsappLink } from '../i18n/translations'
import Accent from './Accent'

/* "Prices and times", inside "The first consultation": the consultation first, apart from the treatments */
export default function Prices() {
  const { t, lang } = useI18n()
  const p = t.prices
  const c = t.contact
  const price = () => new Intl.NumberFormat(lang === 'en' ? 'en-GB' : 'it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(CONSULTATION.fee!)
  return (
    <section className="prices" id="prices" aria-labelledby="prices-title">
      <h2 id="prices-title" data-reveal><Accent lead={p.title} em={p.titleEm} /></h2>
      <div className="prices-grid" data-reveal>
        <div className="card price-box">
          <h3>{c.priceTitle}</h3>
          <p>{PRICE_APPROVED ? fill(c.priceApproved, { price: price(), minutes: CONSULTATION.minutes! }) : c.priceText}</p>
          <a className="pill pill-outline" href={whatsappLink(PRICE_APPROVED ? c.waAdvice : c.waPrice)} target="_blank" rel="noreferrer">
            {PRICE_APPROVED ? t.hero.ctaSecondary : c.priceCta}
          </a>
        </div>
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
