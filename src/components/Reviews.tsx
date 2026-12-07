import master from '../assets/master.jpg'
import { useI18n } from '../i18n/context'
import Accent from './Accent'
import Slider from './Slider'

export default function Reviews() {
  const { t } = useI18n()
  const r = t.reviews
  return (
    <section className="reviews" id="reviews" aria-labelledby="reviews-title">
      <div className="reviews-main" data-reveal>
        <h2 id="reviews-title"><Accent lead={r.title} em={r.titleEm} /></h2>
        <Slider
          className="reviews-slider"
          arrows={false}
          label={`${r.title} ${r.titleEm}`}
          interval={7500}
          items={r.items}
          renderSlide={(review) => (
            <figure className="review">
              <span className="review-quote" aria-hidden="true">“</span>
              <blockquote>{review.text}</blockquote>
              <figcaption>
                <span className="review-stars" role="img" aria-label={r.rating}>★★★★★</span>
                <strong>{review.name}</strong>
                {review.procedure && <small>{review.procedure}</small>}
              </figcaption>
            </figure>
          )}
        />
      </div>
      <div className="reviews-visual" aria-hidden="true">
        <img src={master} alt="" loading="lazy" />
      </div>
    </section>
  )
}
