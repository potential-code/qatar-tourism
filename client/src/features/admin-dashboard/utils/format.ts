import { activeLocale } from '@/lib/format/qatar-time'

/**
 * Number formatting for the admin workspace, in the active language (`ar-QA-u-nu-latn` keeps
 * Latin digits and the same separators, so figures read identically in English and Arabic).
 * Dates and times: `@/lib/format/qatar-time`.
 */

export const count = (value: number) => value.toLocaleString(activeLocale())

export const percent = (value: number) =>
  `${value.toLocaleString(activeLocale(), { maximumFractionDigits: 1 })}%`

export const signed = (value: number) =>
  `${value > 0 ? '+' : ''}${value.toLocaleString(activeLocale(), { maximumFractionDigits: 1 })}`

/** "27 Oct 2026" from a YYYY-MM-DD reporting date. */
export function calendarDate(day: string) {
  return new Intl.DateTimeFormat(activeLocale(), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${day}T12:00:00Z`))
}
