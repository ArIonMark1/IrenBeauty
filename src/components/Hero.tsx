import master from '../assets/master.jpg'
import heroVideo from '../assets/hero_video.mp4'
import { useI18n } from '../i18n/context'
import { CONTACTS } from '../i18n/translations'
import LoopVideo from './LoopVideo'

/*
  Перший екран у стилі atelier: на фоні приглушене відео під пудровою вуаллю,
  ліворуч заголовок (другий рядок каліграфією «пишеться»),
  праворуч арка-портрет у тонкій рамці з плаваючим бейджем.
*/
export default function Hero() {
  const { t } = useI18n()
  const h = t.hero
  const words = h.titleLead.split(' ')

  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      {/* Фонове відео грає по колу з перехресним згасанням (LoopVideo), лише коли hero видно */}
      <LoopVideo src={heroVideo} className="hero-media" videoClassName="hero-video" />
      <span className="hero-veil" aria-hidden="true" />
      <span className="hero-blob hero-blob-blush" aria-hidden="true" />
      <span className="hero-blob hero-blob-lav" aria-hidden="true" />

      <div className="hero-copy">
        <h1 id="hero-title" className="hero-title">
          <span className="hero-lead">
            {words.map((w, i) => (
              <span className="hero-word" key={i} style={{ animationDelay: `${0.35 + i * 0.09}s` }}>{w} </span>
            ))}
          </span>
          <em className="script hero-script">{h.title.replace(/.$/, '')}{/.$/.test(h.title) && <span className="hero-dot">.</span>}</em>
        </h1>
        {/* Абзаци розділені порожнім рядком (\n\n), рядки всередині абзацу — \n */}
        <div className="hero-description">
          {h.text.split('\n\n').map((para, i) => (
            <p key={i}>
              {para.split('\n').map((line, j) => <span key={j}>{j > 0 && <br />}{line}</span>)}
            </p>
          ))}
        </div>
        <div className="hero-actions">
          <a className="pill pill-primary pill-lg" href="#contact">{h.cta}<span className="pill-arrow" aria-hidden="true">→</span></a>
          <a className="pill pill-outline pill-lg" href={CONTACTS.whatsapp} target="_blank" rel="noreferrer">{h.ctaSecondary}</a>
        </div>
        {t.stats.length > 0 ? (
          <dl className="hero-stats">
            {t.stats.map((s, i) => (
              <div key={i}><dt>{s.label}</dt><dd>{s.value}</dd></div>
            ))}
          </dl>
        ) : (
          /* Напрямки — лише текст (не посилання) */
          <div className="hero-directions">
            <ul aria-label={h.directionsLabel}>
              {t.services.items.map((s, i) => <li key={i}>{s.title}</li>)}
            </ul>
          </div>
        )}
      </div>

      <div className="hero-visual">
        <span className="hero-frame" aria-hidden="true" />
        <figure className="arch hero-arch">
          <img src={master} alt={h.photoAlt} fetchPriority="high" />
        </figure>
        <div className="hero-badge">
          <p className="script">{h.badge}</p>
          <p>{h.badgeNote}</p>
        </div>
      </div>
    </section>
  )
}
