import { useI18n } from '../i18n/context'
import Accent from './Accent'

/* Three short excerpts from client messages: no rating, no rotation, no photos */
export default function Reviews() {
  const { t } = useI18n()
  const r = t.reviews
  return (
    <section className="reviews section-pad" id="reviews" aria-labelledby="reviews-title">
      <div className="section-heading" data-reveal>
        <h2 id="reviews-title"><Accent lead={r.title} em={r.titleEm} /></h2>
        <p className="section-lead">{r.lead}</p>
      </div>
      <ul className="reviews-list">
        {r.items.map((review, i) => (
          <li key={i} className="card review" data-reveal>
            <figure>
              <figcaption>
                <span className="review-initial" aria-hidden="true">{review.name.charAt(0)}</span>
                <span><strong>{review.name}</strong><small>{review.theme}</small></span>
              </figcaption>
              <blockquote>«{review.text}»</blockquote>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}
