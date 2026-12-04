import { useI18n } from '../i18n/context'
import Accent from './Accent'

/* Тонкі лінійні іконки переваг */
const icons = [
  <svg key="person" viewBox="0 0 32 32"><circle cx="16" cy="11" r="5" /><path d="M6 27c1.5-5.5 5.5-8 10-8s8.5 2.5 10 8" /></svg>,
  <svg key="spark" viewBox="0 0 32 32"><path d="M16 3v8M16 21v8M3 16h8M21 16h8M7 7l5 5M20 20l5 5M25 7l-5 5M12 20l-5 5" /></svg>,
  <svg key="leaf" viewBox="0 0 32 32"><path d="M6 26C6 13 14 6 27 5c-1 13-8 21-21 21z" /><path d="M6 26 18 14" /></svg>,
]

/* «Як працює Ірина»: заголовок ліворуч, три принципи в колонках праворуч */
export default function Highlights() {
  const { t } = useI18n()
  const h = t.highlights
  return (
    <section className="highlights" aria-labelledby="highlights-title" data-reveal>
      <div className="highlights-intro">
        <h2 id="highlights-title"><Accent lead={h.title} em={h.titleEm} /></h2>
        <p>{h.text}</p>
      </div>
      <ul className="highlights-list">
        {h.items.map((item, i) => (
          <li key={i} className="card lift">
            <span className="highlight-icon" aria-hidden="true">{icons[i]}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
