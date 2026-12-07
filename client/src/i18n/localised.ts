import { COPY as AR_ADMIN, RULES as AR_ADMIN_RULES } from '@shared/content/ar/admin'
import {
  COPY as AR_INTEGRATIONS,
  RULES as AR_INTEGRATIONS_RULES,
} from '@shared/content/ar/integrations'
import { COPY as AR_LEARNER, RULES as AR_LEARNER_RULES } from '@shared/content/ar/learner'
import { COPY as AR_MGMT, RULES as AR_MGMT_RULES } from '@shared/content/ar/mgmt'
import { COPY as AR_SEED, RULES as AR_SEED_RULES } from '@shared/content/ar/seed'
import { COPY as AR_TRAINER, RULES as AR_TRAINER_RULES } from '@shared/content/ar/trainer'
import type { ArabicRule } from '@shared/content/ar/types'
import { AR_CURRICULUM } from '@shared/content/curriculum-ar'
import { AR_PRACTICE } from '@shared/content/scenarios-ar'

/**
 * Seed copy is stored in English. `tr` and `localised` show the Arabic variant (keyed by the exact
 * English text) when the language is Arabic and one exists, and fall back to the English text.
 * English values, ids and counts are never changed, and Arabic is never stored.
 *
 * Lookup order: the exact-text dictionaries in `ARABIC_DICTIONARIES` (curriculum, practice, then
 * the lane dictionaries in `shared/content/ar/*`), then copy added with `registerArabicCopy`, then
 * the template rules (built in first, then each lane's `RULES`). A unit test keeps every English
 * key mapped to one Arabic value across the dictionaries.
 */
export const ARABIC_DICTIONARIES: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  curriculum: AR_CURRICULUM,
  practice: AR_PRACTICE,
  seed: AR_SEED,
  trainer: AR_TRAINER,
  admin: AR_ADMIN,
  mgmt: AR_MGMT,
  integrations: AR_INTEGRATIONS,
  learner: AR_LEARNER,
}

/** Every dictionary merged once; the first dictionary to define a key wins. */
const DICTIONARY: Readonly<Record<string, string>> = Object.assign(
  {},
  ...Object.values(ARABIC_DICTIONARIES).reverse(),
)

const EXTRA: Record<string, string> = {}

/** Lets a feature register more Arabic seed copy (e.g. role-play scenarios). */
export function registerArabicCopy(copy: Readonly<Record<string, string>>): void {
  Object.assign(EXTRA, copy)
}

/** Text in the given language; English (or text with no Arabic variant) is returned unchanged. */
export function tr(text: string, lang: string | undefined): string
export function tr(
  text: string | null | undefined,
  lang: string | undefined,
): string | null | undefined
export function tr(text: string | null | undefined, lang: string | undefined) {
  if (text == null || lang !== 'ar') return text
  return DICTIONARY[text] ?? EXTRA[text] ?? trDynamic(text)
}

/**
 * Sentences the mock services assemble from a template plus seed titles ("Continue: <title>").
 * Each rule translates the template and the titles inside it.
 */
const STRENGTH: Record<string, string> = {
  'needs discovery': 'استكشاف الاحتياجات',
  'information checking': 'التحقق من المعلومات',
  'visitor communication': 'التواصل مع الزائر',
  'service recovery': 'تدارك الخدمة',
  'information protection': 'حماية المعلومات',
}
const at = (text: string) => tr(text, 'ar')
/**
 * Translates a list of titles joined by ", " and " and ". A title can itself contain " and "
 * ("Clear and inclusive communication"), so the longest run of pieces that is a known title wins.
 */
const titles = (list: string) => {
  const pieces = list.split(/(, | and )/)
  const out: string[] = []
  for (let i = 0; i < pieces.length; i += 2) {
    let end = pieces.length - 1
    while (end > i && !(pieces.slice(i, end + 1).join('') in DICTIONARY)) end -= 2
    out.push(at(pieces.slice(i, end + 1).join('')))
    i = end
  }
  return out.join('، ').replace(/، ([^،]+)$/, ' و$1')
}
const BUILT_IN_RULES: ArabicRule[] = [
  [/^Continue: (.+)$/, (m) => `تابع: ${at(m[1] as string)}`],
  [/^Start: (.+)$/, (m) => `ابدأ: ${at(m[1] as string)}`],
  [/^Recommended: (.+)$/, (m) => `موصى به: ${at(m[1] as string)}`],
  [/^Baseline gap: (.+)$/, (m) => `فجوة في التقييم الأساسي: ${at(m[1] as string)}`],
  [
    /^Your post-assessment was below (\d+) percent\. A short review .*$/,
    (m) =>
      `كانت نتيجة تقييمك البعدي أقل من ${m[1]} بالمئة. نقترح مراجعة قصيرة للوحدات المرتبطة بأضعف مجالاتك. ولا تمنع المراجعة إكمال البرنامج.`,
  ],
  [
    /^([^.]+)\. A (\d+)-minute refresher chosen from your baseline\. .*$/,
    (m) =>
      `${at(m[1] as string)}. دورة تنشيطية مدتها ${m[2]} دقيقة اختيرت وفق تقييمك الأساسي. وهي اختيارية ولا تغيّر وحداتك الإلزامية.`,
  ],
  [
    /^Your ([^.]+) skills are strong\.$/,
    (m) => `مهاراتك في ${STRENGTH[m[1] as string] ?? m[1]} قوية.`,
  ],
  [
    /^We recommend starting with ([^.]+) because (these were your lowest baseline areas|this was your lowest baseline area)\.$/,
    (m) =>
      `نوصي بالبدء بـ${titles(m[1] as string)} ${
        m[2]?.startsWith('these') ? 'لأنها كانت أضعف مجالاتك' : 'لأنه كان أضعف مجالاتك'
      } في التقييم الأساسي.`,
  ],
  [
    /^Your baseline shows no gaps, so we recommend the standard order of your path\.$/,
    () => 'لا يُظهر تقييمك الأساسي أي فجوات، لذا نوصي بالترتيب المعتاد لمسارك.',
  ],
  [
    /^Complete your baseline assessment so the recommendation can reflect your starting point\.$/,
    () => 'أكمل تقييمك الأساسي حتى تعكس التوصية نقطة انطلاقك.',
  ],
  [
    /^Your ([^.]+) role also benefits from ([^.]+)\.$/,
    (m) => `يستفيد دورك الوظيفي أيضًا من: ${at(m[2] as string)}.`,
  ],
]

/** Built-in rules first, then each lane's rules from `shared/content/ar/*`. */
const RULES: readonly ArabicRule[] = [
  ...BUILT_IN_RULES,
  ...AR_SEED_RULES,
  ...AR_TRAINER_RULES,
  ...AR_ADMIN_RULES,
  ...AR_MGMT_RULES,
  ...AR_INTEGRATIONS_RULES,
  ...AR_LEARNER_RULES,
]

function trDynamic(text: string): string {
  // The recommendation rationale joins several sentences; translate each one.
  if (text.includes('. ') && !RULES.some(([re]) => re.test(text))) {
    const parts = text.match(/[^.]+\.(?:\s|$)/g)
    if (parts && parts.length > 1) return parts.map((part) => tr(part.trim(), 'ar')).join(' ')
  }
  for (const [re, fn] of RULES) {
    const m = text.match(re)
    if (m) return fn(m, at)
  }
  return text
}

/**
 * Text fields `localised` translates: catalogue rows (courses, programmes, paths, path items,
 * assessments, rules) plus people, sessions, credentials, notifications and approvals. A string
 * field is translated; an array of strings (`expertise`) is translated item by item.
 */
export const TEXT_FIELDS = [
  'title',
  'name',
  'summary',
  'description',
  'audience',
  'formatLabel',
  'durationLabel',
  'completionText',
  'stage',
  'note',
  'brief',
  'transcript',
  'bio',
  'jobTitle',
  'room',
  'location',
  'venue',
  'issuer',
  'organisationName',
  'body',
  'subject',
  'reason',
  'label',
  'expertise',
] as const

/**
 * Returns a copy of `row` with its user-visible text fields (`TEXT_FIELDS`) in the language.
 * Fields without an Arabic variant stay English; non-text fields (ids, codes, emails, numbers)
 * are untouched. Shallow: nested objects are not translated.
 */
export function localised<T extends object>(row: T, lang: string | undefined): T {
  if (lang !== 'ar') return row
  const out = { ...row } as Record<string, unknown>
  for (const field of TEXT_FIELDS) {
    const value = out[field]
    if (typeof value === 'string') out[field] = tr(value, lang)
    else if (Array.isArray(value) && value.every((item) => typeof item === 'string')) {
      out[field] = value.map((item: string) => tr(item, lang))
    }
  }
  return out as T
}

/**
 * Editable inputs that hold a stored English value: `shownValue` is what the input shows (the
 * Arabic translation while the value is still the stored one), and `storedValue` maps the input
 * back, so saving an untouched translation saves the original English and no Arabic is stored.
 */
export function shownValue(value: string, original: string, lang: string | undefined): string {
  return value === original ? tr(original, lang) : value
}
export function storedValue(input: string, original: string, lang: string | undefined): string {
  return input === tr(original, lang) ? original : input
}
