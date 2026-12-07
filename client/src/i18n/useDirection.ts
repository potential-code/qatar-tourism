import { useTranslation } from 'react-i18next'
import { isLanguage, LANGUAGE_DIRECTION } from './index'

export type TextDirection = 'ltr' | 'rtl'

/**
 * Direction of the active language. Read from i18next rather than `<html dir>` because React
 * re-renders on `languageChanged`, which fires just before `<html dir>` is updated; the two always
 * agree once the switch settles.
 */
export function useDirection(): TextDirection {
  const { i18n } = useTranslation()
  const language = i18n.resolvedLanguage ?? i18n.language
  return isLanguage(language) ? LANGUAGE_DIRECTION[language] : 'ltr'
}

/** True when the active language is written right to left (Arabic). */
export const useIsRtl = (): boolean => useDirection() === 'rtl'
