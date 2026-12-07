import { tr } from '@/i18n/localised'

/**
 * Seed text fields the learner and public screens show (on top of `localised`'s `TEXT_FIELDS`):
 * session, trainer and booking fields that the mock services return in English.
 */
const FIELDS = new Set([
  'title',
  'name',
  'fullName',
  'headline',
  'summary',
  'description',
  'stage',
  'level',
  'venue',
  'room',
  'location',
  'reason',
  'label',
  'note',
  'bio',
  'organisation',
  'organisationName',
  'jobTitle',
  'sessionTitle',
  'courseTitle',
  'certificateTitle',
  'programmeTitle',
  'trainerName',
  'trainerHeadline',
  'learnerName',
  'formatLabel',
  'durationLabel',
  'completionText',
  'issuer',
])

/**
 * A copy of `value` with every seed text field (`FIELDS`), at any depth, in the language. Arrays
 * and nested objects are walked; ids, codes, dates and numbers are untouched, and Arabic is never
 * written back to the store. English returns the value itself.
 */
export function localiseDeep<T>(value: T, lang: string | undefined): T {
  if (lang !== 'ar') return value
  return walk(value, lang) as T
}

function walk(value: unknown, lang: string): unknown {
  if (Array.isArray(value)) return value.map((item) => walk(item, lang))
  if (value === null || typeof value !== 'object') return value
  if (Object.getPrototypeOf(value) !== Object.prototype) return value
  const out: Record<string, unknown> = {}
  for (const [key, field] of Object.entries(value)) {
    out[key] = typeof field === 'string' && FIELDS.has(key) ? tr(field, lang) : walk(field, lang)
  }
  return out
}
