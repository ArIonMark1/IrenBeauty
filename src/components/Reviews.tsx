import { useI18n } from '../i18n/context'
import Accent from './Accent'
import Photo from './Photo'
import Slider from './Slider'

/* Client messages as a deck of cards next to the artist's photo. No rating */
export default function Reviews() {
  const { t } = useI18n()
  const r = t.reviews
  return (
    <section className="reviews section-pad" id="reviews" aria-labelledby="reviews-title">
      <div className="reviews-head" data-reveal>
        <h2 id="reviews-title"><Accent lead={r.title} em={r.titleEm} /></h2>
        <p className="section-lead">{r.lead}</p>
      </div>
      <div className="reviews-visual" data-reveal aria-hidden="true">
        <Photo name="reviews" alt="" sizes="(max-width: 980px) 400px, 550px" />
      </div>
      <div className="reviews-deck" data-reveal>
        <Slider
          className="deck"
          label={`${r.title} ${r.titleEm}`}
          items={r.items}
          renderSlide={(review) => (
            <figure className="review">
              <figcaption>
                <span className="review-initial" aria-hidden="true">{review.name.charAt(0)}</span>
                <span>
                  <strong>{review.name}</strong>
                  {review.theme && <small>{review.theme}</small>}
                </span>
              </figcaption>
              <blockquote>{review.text}</blockquote>
            </figure>
          )}
        />
      </div>
    </section>
  )
}
