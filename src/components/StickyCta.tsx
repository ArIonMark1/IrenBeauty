import { useI18n } from '../i18n/context'
import { CONTACTS } from '../i18n/translations'

/* Панель швидкого запису внизу екрана: видно лише на планшетах і телефонах (див. App.css) */
export default function StickyCta() {
  const { t } = useI18n()
  return (
    <nav className="sticky-cta" aria-label={t.sticky.label}>
      <a className="pill pill-primary" href="#contact">{t.sticky.book}</a>
      <a className="pill pill-outline" href={CONTACTS.whatsapp} target="_blank" rel="noreferrer">{t.sticky.whatsapp}</a>
    </nav>
  )
}
