import { useTranslation } from 'react-i18next'
import { activeLocale } from './qatar-time'

/**
 * Locale of the active language for `Intl` and `toLocaleString`: `en-GB`, or `ar-QA-u-nu-latn`
 * (Arabic with Latin digits). Re-renders the caller when the language changes. Outside React use
 * `activeLocale()` from `@/lib/format/qatar-time`.
 */
export function useLocale(): string {
  // Subscribes the component to language changes; the locale itself comes from activeLocale().
  useTranslation()
  return activeLocale()
}
