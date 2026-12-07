import { useTranslation } from 'react-i18next'
import { tr } from '@/i18n/localised'

/**
 * Seed text (trainer names, titles, bios, session titles, rooms) in the active language. The mock
 * services return English; this translates at render time and never stores Arabic.
 */
export function useSeedText(): <T extends string | null | undefined>(text: T) => T {
  const { i18n } = useTranslation()
  return <T extends string | null | undefined>(text: T) => tr(text, i18n.language) as T
}
