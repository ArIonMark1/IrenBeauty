import { useI18n } from '../i18n/context'
import { Brand } from './Header'
import LanguageSwitcher from './LanguageSwitcher'
import Accent from './Accent'

/*
  Сторінка #privacy (посилання з футера): замість лендінгу показується коротка політика конфіденційності.
  Логотип і кнопка ведуть на #home, тобто назад на лендінг.
*/
export default function PrivacyPage() {
  const { t } = useI18n()
  const p = t.privacy
  return (
    <>
      <header className="privacy-header">
        <Brand />
        <LanguageSwitcher />
      </header>
      <article className="privacy" aria-labelledby="privacy-title">
        <h1 id="privacy-title"><Accent lead={p.title} em={p.titleEm} /></h1>
        <p className="privacy-updated">{p.updated}</p>
        {p.paragraphs.map((text, i) => <p key={i}>{text}</p>)}
        <a className="pill pill-primary" href="#home"><span className="pill-arrow" aria-hidden="true">←</span>{p.back}</a>
      </article>
    </>
  )
}
