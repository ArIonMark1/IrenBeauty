import type { CSSProperties } from 'react'
import { useI18n } from '../i18n/context'
import { LANGS } from '../i18n/translations'

/* Перемикач мов: пудрова «пігулка» плавно їде під активну мову */
export default function LanguageSwitcher() {
  const { lang, setLang, t } = useI18n()
  const index = LANGS.findIndex((l) => l.code === lang)
  return (
    <div className="lang-switch" role="group" aria-label={t.nav.language} style={{ '--i': index } as CSSProperties}>
      <span className="lang-thumb" aria-hidden="true" />
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          lang={l.code}
          className={l.code === lang ? 'is-active' : ''}
          aria-pressed={l.code === lang}
          aria-label={l.name}
          onClick={() => setLang(l.code)}
        >
          {l.label}
        </button>
      ))}
    </div>
  )
}
