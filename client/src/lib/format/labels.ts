/**
 * Shared, language-aware labels for machine codes and counted nouns. English output is exactly
 * the text the screens showed before Arabic covered every portal; Arabic comes from
 * `common:status.*` and `common:nouns.*` (with all six Arabic plural forms).
 */
import i18n from '@/i18n'
import { tr } from '@/i18n/localised'
import { activeLocale } from './qatar-time'

const isArabic = () => (i18n.resolvedLanguage ?? i18n.language) === 'ar'

/** "in_progress" or "in-progress" to "inProgress", the shape of `common:status.*` keys. */
export const statusKey = (code: string) =>
  code.trim().replace(/[_\s-]+([a-zA-Z0-9])/g, (_, c: string) => c.toUpperCase())

/** "guest_services" to "Guest services" (English only). */
export function humaniseCode(value: string): string {
  const spaced = value.replace(/[_-]+/g, ' ').trim()
  return spaced.charAt(0).toUpperCase() + spaced.slice(1)
}

/**
 * A status or other machine code in the active language: `common:status.<camelCase>` when that
 * key exists, then the seed dictionaries (`tr`), then the humanised English ("Guest services").
 * English output is always the humanised code, as before.
 */
export function codeLabel(code: string | null | undefined, fallback = 'Not set'): string {
  if (!code) return isArabic() ? i18n.t('status.notSet') : fallback
  const english = humaniseCode(code)
  if (!isArabic()) return english
  const key = `status.${statusKey(code)}`
  if (i18n.exists(key, { ns: 'common' })) return String(i18n.t(key as never))
  return tr(english, 'ar')
}

/** Noun keys in `common:nouns`. */
export type CountNoun =
  | 'records'
  | 'accounts'
  | 'attempts'
  | 'events'
  | 'learners'
  | 'sessions'
  | 'items'
  | 'results'

const isCountNoun = (noun: string): noun is CountNoun =>
  i18n.exists(`nouns.${noun}`, { ns: 'common' })

/**
 * The noun for `count` items: in English the noun passed in ("records"), in Arabic the right
 * plural form of `common:nouns.<noun>`. Unknown nouns go through `tr` and are otherwise unchanged.
 */
export function countNoun(count: number, noun: string): string {
  if (!isArabic()) return noun
  return isCountNoun(noun) ? String(i18n.t(`nouns.${noun}`, { count })) : tr(noun, 'ar')
}

/** "1,284 records" / "1,284 سجلًا": a localised count followed by its noun. */
export function countWithNoun(count: number, noun: string): string {
  return `${count.toLocaleString(activeLocale())} ${countNoun(count, noun)}`
}
