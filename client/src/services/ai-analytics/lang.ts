import { AI_FALLBACK, COPY_AI } from '@shared/content/ar/admin-ai'
import { tr } from '@/i18n/localised'

/** The language an answer is written in. Anything but Arabic is English. */
export type AnswerLang = 'en' | 'ar'
export const answerLang = (lang: string | undefined): AnswerLang => (lang === 'ar' ? 'ar' : 'en')

/** Arabic noun forms after a number: 1, 2, 3 to 10, 11 to 99, and 0 or 100+. */
export type ArabicCount = { one: string; two: string; few: string; many: string; other: string }

/**
 * Writing helpers for one answer language. Numbers come from the same values in both languages
 * and always use Latin digits (`ar-QA-u-nu-latn`), so an Arabic answer carries the same figures
 * as its English twin.
 */
export function writer(lang: AnswerLang) {
  const ar = lang === 'ar'
  const locale = ar ? 'ar-QA-u-nu-latn' : 'en-GB'
  const n = (value: number) => value.toLocaleString(locale)
  const decimal = (value: number) => value.toLocaleString(locale, { maximumFractionDigits: 1 })
  /** A label the assistant builds: its Arabic from the dictionaries, else the assistant's own. */
  const t = (text: string): string => {
    if (!ar) return text
    const own = COPY_AI[text]
    if (own) return own
    const shared = tr(text, 'ar')
    return shared !== text ? shared : (AI_FALLBACK[text] ?? text)
  }
  return {
    ar,
    lang,
    n,
    pct: (value: number) => `${decimal(value)}%`,
    signed: (value: number) => `${value >= 0 ? '+' : ''}${decimal(value)}`,
    t,
    /** `t` for an optional value: null stays null. */
    maybe: (text: string | null | undefined) => (text == null ? null : t(text)),
    /** Seed text (names, organisations, competencies, stages) in the language. */
    seed: (text: string) => (ar ? t(text) : text),
    /** "a, b and c" or "أ، ب وج". */
    list: (items: string[]) => {
      if (items.length <= 1) return items.join('')
      return ar
        ? `${items.slice(0, -1).join('، ')} و${items.at(-1)}`
        : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`
    },
    /** "12 يومًا", "3 أيام", "يومان": a count with the right Arabic noun form. */
    count: (value: number, forms: ArabicCount) => {
      if (value === 1) return forms.one
      if (value === 2) return forms.two
      const rest = value % 100
      if (rest >= 3 && rest <= 10) return `${n(value)} ${forms.few}`
      if (rest >= 11 && rest <= 99) return `${n(value)} ${forms.many}`
      return `${n(value)} ${forms.other}`
    },
  }
}
export type Writer = ReturnType<typeof writer>

export const DAYS: ArabicCount = {
  one: 'يوم واحد',
  two: 'يومان',
  few: 'أيام',
  many: 'يومًا',
  other: 'يوم',
}
