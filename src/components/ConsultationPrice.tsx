import { CONSULTATION } from '../config/prices'
import { useI18n } from '../i18n/context'
import { whatsappLink } from '../i18n/translations'

/* Price of the first consultation, the same box in "Prices" and in the request form */
export default function ConsultationPrice() {
  const { t, lang } = useI18n()
  const c = t.contact
  const { fee, minutes } = CONSULTATION
  const approved = fee !== null && minutes !== null
  return (
    <div className="price-box">
      {approved ? (
        <h3>
          {t.prices.first} · {minutes} min · {fee === 0 ? t.prices.free : new Intl.NumberFormat(lang === 'en' ? 'en-GB' : 'it-IT', { style: 'currency', currency: 'EUR' }).format(fee)}
        </h3>
      ) : (
        <>
          <h3>{c.priceTitle}</h3>
          <p>{c.priceText}</p>
          <a className="pill pill-outline" href={whatsappLink(c.waPrice)} target="_blank" rel="noreferrer">{c.priceCta}</a>
        </>
      )}
    </div>
  )
}
