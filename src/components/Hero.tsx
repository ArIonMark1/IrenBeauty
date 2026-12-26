import { useSyncExternalStore } from 'react'
import heroVideo from '../assets/hero_video.mp4'
import { useI18n } from '../i18n/context'
import { whatsappLink } from '../i18n/translations'
import LoopVideo from './LoopVideo'
import Photo from './Photo'

/* Phones get no background video: the page's own onyx background is enough and costs nothing */
const PHONE = '(max-width: 767px)'
const onPhoneChange = (notify: () => void) => {
  const media = window.matchMedia(PHONE)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}
const isPhone = () => window.matchMedia(PHONE).matches

/*
  Перший екран у стилі atelier: на фоні приглушене відео під пудровою вуаллю (не на телефоні),
  ліворуч заголовок (другий рядок каліграфією «пишеться»), праворуч арка-портрет у тонкій рамці
  з плаваючим бейджем. До 980px портрет стоїть під текстом і кнопками.
*/
export default function Hero() {
  const { t } = useI18n()
  const h = t.hero
  const words = h.titleLead.split(' ')
  const phone = useSyncExternalStore(onPhoneChange, isPhone)

  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      {/* Фонове відео грає по колу з перехресним згасанням (LoopVideo), лише коли hero видно */}
      {!phone && <LoopVideo src={heroVideo} className="hero-media" videoClassName="hero-video" />}
      <span className="hero-veil" aria-hidden="true" />
      <span className="hero-blob hero-blob-blush" aria-hidden="true" />
      <span className="hero-blob hero-blob-lav" aria-hidden="true" />

      <div className="hero-copy">
        <p className="hero-overline">{h.overline}</p>
        <h1 id="hero-title" className="hero-title">
          <span className="hero-lead">
            {words.map((w, i) => (
              <span className="hero-word" key={i} style={{ animationDelay: `${0.35 + i * 0.09}s` }}>{w} </span>
            ))}
          </span>
          <em className="script hero-script">{h.title.replace(/.$/, '')}{/\.$/.test(h.title) && <span className="hero-dot">.</span>}</em>
        </h1>
        <div className="hero-description">
          <p>{h.text}</p>
        </div>
        <div className="hero-actions">
          <a className="pill pill-primary pill-lg" href="#booking">{h.cta}<span className="pill-arrow" aria-hidden="true">→</span></a>
          <a className="pill pill-outline pill-lg" href={whatsappLink(t.contact.waAdvice)} target="_blank" rel="noreferrer">{h.ctaSecondary}</a>
        </div>
        <p className="hero-note">{h.note}</p>
        <a className="qa-link" href="#process">{h.how}<span className="pill-arrow" aria-hidden="true">→</span></a>
      </div>

      <div className="hero-visual">
        <span className="hero-frame" aria-hidden="true" />
        <figure className="arch hero-arch">
          <Photo name="hero" alt={h.photoAlt} sizes="(max-width: 767px) 80vw, 450px" loading="eager" fetchPriority="high" />
        </figure>
        <div className="hero-badge">
          <p className="script">{h.badge}</p>
          <p>{h.badgeNote}</p>
        </div>
      </div>
    </section>
  )
}
