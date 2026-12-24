import master from '../assets/master2.jpg'
import detail from '../../img_beauty/master_at_work.jpg'
import { useI18n } from '../i18n/context'
import Accent from './Accent'
import { whatsappLink } from '../i18n/translations'

/* "Hi, I'm Irina": арка з портретом і маленьке фото процедури, що заходить на її край */
export default function About() {
  const { t } = useI18n()
  const a = t.about
  return (
    <section className="about section-pad" id="about" aria-labelledby="about-title">
      <div className="about-media" data-reveal>
        <figure className="arch about-arch">
          <img src={master} alt={a.photoAlt} loading="lazy" />
        </figure>
        <figure className="about-detail">
          <img src={detail} alt={a.detailAlt} loading="lazy" />
          <figcaption>{a.detailCaption}</figcaption>
        </figure>
      </div>
      <div className="about-copy" data-reveal>
        <h2 id="about-title"><Accent lead={a.title} em={a.titleEm} /></h2>
        {a.paragraphs.map((p, i) => <p className="about-text" key={i}>{p}</p>)}
        <div className="about-actions">
          <a className="pill pill-primary" href={whatsappLink(t.contact.waAdvice)} target="_blank" rel="noreferrer">{a.cta}<span className="pill-arrow" aria-hidden="true">→</span></a>
          <div className="signature">{a.signature}</div>
        </div>
      </div>
    </section>
  )
}
