import i18n from '@/i18n'
import { tr } from '@/i18n/localised'
import { statusKey } from '@/lib/format/labels'

/**
 * A report value or label in the language. Service text stays English (definitions, seed rows);
 * Arabic comes from the dictionaries (`shared/content/ar/*`) at render time, then from
 * `common:status.*` for a plain status word ("Completed", "Pending review"). A list the service
 * joined with "; " or ", " ("Program A, Program B") is translated piece by piece when the whole
 * string has no entry. English (any language but 'ar') is returned unchanged.
 */
export function reportText(value: string, lang: string | undefined): string {
  if (lang !== 'ar' || !value) return value
  const whole = tr(value, 'ar')
  if (whole !== value) return whole
  const camel = statusKey(value)
  const key = `status.${camel.charAt(0).toLowerCase()}${camel.slice(1)}`
  if (/^[A-Za-z][A-Za-z ]*$/.test(value) && i18n.exists(key, { ns: 'common' }))
    return String(i18n.t(key as never, { ns: 'common', lng: 'ar' }))
  if (value.includes('; '))
    return value
      .split('; ')
      .map((part) => reportText(part, lang))
      .join('؛ ')
  if (value.includes(', ')) {
    const pieces = value.split(', ')
    const parts = pieces.map((part) => reportText(part, lang))
    // Rejoin only when a piece is known, so free text keeps its English comma.
    if (parts.some((part, index) => part !== pieces[index])) return parts.join('، ')
  }
  return value
}
