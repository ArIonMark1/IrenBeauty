import { createContext, useContext } from 'react'
import { translations, type Dict, type Lang } from './translations'

export type I18n = { lang: Lang; t: Dict; setLang: (lang: Lang) => void }

export const I18nContext = createContext<I18n>({ lang: 'uk', t: translations.uk, setLang: () => {} })

/** Поточна мова, словник і функція зміни мови */
export const useI18n = () => useContext(I18nContext)

/** Підставляє значення в рядок-шаблон: fill('{n} з {total}', { n: 1, total: 5 }) */
export const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''))
