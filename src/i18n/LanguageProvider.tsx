import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { I18nContext } from './context'
import { translations, type Lang } from './translations'

const STORAGE_KEY = 'irenbeauty-lang'

/* Мова за замовчуванням: збережений вибір → італійська (основна мова сайту), незалежно від мови браузера */
function detectLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'uk' || saved === 'en' || saved === 'it') return saved
  } catch {
    /* localStorage може бути недоступний (приватний режим) */
  }
  return 'it'
}

export default function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detectLang)
  const t = translations[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t.meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description)
  }, [lang, t])

  const value = useMemo(
    () => ({
      lang,
      t,
      setLang: (next: Lang) => {
        setLangState(next)
        try {
          localStorage.setItem(STORAGE_KEY, next)
        } catch {
          /* ігноруємо: вибір просто не збережеться */
        }
      },
    }),
    [lang, t],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
