import { PEOPLE_COPY, PEOPLE_RULES } from './seed-people'
import { RECORDS_COPY, RECORDS_RULES } from './seed-records'
import { SESSIONS_COPY, SESSIONS_RULES } from './seed-sessions'
import type { ArabicRule } from './types'

/**
 * Arabic seed and service copy owned by L5 seed data: every user-facing seed string (people and
 * organisation names in Arabic script, trainer titles, bios, expertise, languages, session titles,
 * rooms, venues, credentials, approvals, audit and activity text).
 *
 * Keyed by the exact English text, which is never changed. Shown at render time through
 * `tr()` / `localised()` (client/src/i18n/localised.ts); Arabic is never stored in IndexedDB.
 * One English key must map to one Arabic value across every dictionary (unit test
 * client/src/i18n/__tests__/arabic-dictionaries.test.ts). Glossary: docs/ARABIC-GLOSSARY.md.
 *
 * Split by area: `seed-people.ts` (names, trainers, job titles, organisations, places),
 * `seed-sessions.ts` (sessions, venues, session notifications) and `seed-records.ts`
 * (credentials, approvals, audit, integrations, role-play, reviews, written responses).
 * Strings other lanes list in docs/i18n-missing/*.md go in `MISSING_COPY` below.
 */

/** Seed strings reported by other lanes in docs/i18n-missing/L1.md to L6.md. */
const MISSING_COPY: Record<string, string> = {}

export const COPY: Readonly<Record<string, string>> = {
  ...PEOPLE_COPY,
  ...SESSIONS_COPY,
  ...RECORDS_COPY,
  ...MISSING_COPY,
}

/** Template sentences built from seed text. Checked after the exact-text dictionaries. */
export const RULES: readonly ArabicRule[] = [...SESSIONS_RULES, ...RECORDS_RULES, ...PEOPLE_RULES]

export { arabicPersonName } from './seed-people'
