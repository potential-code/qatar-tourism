import i18n from '@/i18n'
import { codeLabel, countWithNoun } from '@/lib/format/labels'
import { qatarDate, qatarDateTime, qatarTime } from '@/lib/format/qatar-time'

/** Management screens show a placeholder where a date was never recorded ("Not recorded"). */
const notRecorded = () => i18n.t('status.notRecorded')

export const qDate = (value: string | null | undefined) => qatarDate(value) || notRecorded()

export const qDateTime = (value: string | null | undefined) =>
  qatarDateTime(value, { label: false }) || notRecorded()

export const qTime = (value: string) => qatarTime(value)

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

/**
 * "guest_services" to "Guest services". In Arabic a `common:status.*` key ("in_progress" to
 * "قيد التقدّم") or a seed dictionary entry is used when one exists. Empty is "Not set".
 */
export function humanise(value: string | null | undefined): string {
  return codeLabel(value)
}

/**
 * "1 record" / "3 records" in English. In Arabic, when `many` is a `common:nouns` key the right
 * Arabic plural form is used ("3 سجلات", "11 سجلًا").
 */
export const plural = (n: number, one: string, many = `${one}s`) =>
  i18n.resolvedLanguage === 'ar' || i18n.language === 'ar'
    ? countWithNoun(n, many)
    : `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`
