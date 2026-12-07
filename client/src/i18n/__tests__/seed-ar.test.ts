import { describe, expect, test } from 'bun:test'
import { arabicPersonName } from '@shared/content/ar/seed'
import { buildSeed } from '@/mocks/seed'
import { tr } from '../localised'

/**
 * Lane L5: every user-facing English string in the demo seed has Arabic through `tr()`, and the
 * generated learner names render fully in Arabic script. The seed itself stays English.
 */
const seed = buildSeed('2026-12-07')

const LATIN = /[A-Za-z]/
/** Acronyms and codes the glossary keeps Latin inside Arabic text. */
const ALLOWED_LATIN =
  /\b(?:SCORM|xAPI|CRM|LMS|CPD|OAuth|REST|Webhooks|HTML|PDF|QT-[A-C]|C0\d|[ABC])\b/g

type Field = readonly [label: string, values: readonly (string | null | undefined)[]]

const strings = (values: unknown[]): string[] =>
  values.flatMap((v) => (Array.isArray(v) ? v : [v])).filter((v): v is string => !!v)

/** Seed fields shown to users. Ids, codes, emails, enums, URLs and dates are left out. */
const FIELDS: Field[] = [
  ['profiles.fullName', seed.profiles.map((p) => p.fullName)],
  ['profiles.jobTitle', seed.profiles.map((p) => p.jobTitle)],
  ['profiles.city', seed.profiles.map((p) => p.city)],
  ['profiles.country', seed.profiles.map((p) => p.country)],
  ['profiles.preferredLanguage', seed.profiles.map((p) => p.preferredLanguage)],
  ['profiles.accessibilityRequest', seed.profiles.map((p) => p.accessibilityRequest)],
  ['profiles.lockReason', seed.profiles.map((p) => p.lockReason)],
  ['users.name', seed.users.map((u) => u.name)],
  ['organisations.name', seed.organisations.map((o) => o.name)],
  ['organisations.city', seed.organisations.map((o) => o.city)],
  ['trainerProfiles.fullName', seed.trainerProfiles.map((t) => t.fullName)],
  ['trainerProfiles.headline', seed.trainerProfiles.map((t) => t.headline)],
  ['trainerProfiles.bio', seed.trainerProfiles.map((t) => t.bio)],
  ['trainerProfiles.organisation', seed.trainerProfiles.map((t) => t.organisation)],
  ['trainerProfiles.expertise', strings(seed.trainerProfiles.map((t) => t.expertise))],
  ['trainerProfiles.languages', strings(seed.trainerProfiles.map((t) => t.languages))],
  ['sessions.title', seed.sessions.map((s) => s.title)],
  ['sessions.description', seed.sessions.map((s) => s.description)],
  ['sessions.venue', seed.sessions.map((s) => s.venue)],
  ['sessions.room', seed.sessions.map((s) => s.room)],
  [
    'sessions.venue+room',
    seed.sessions.map((s) => [s.venue, s.room].filter(Boolean).join(', ') || null),
  ],
  ['sessions.accessNote', seed.sessions.map((s) => s.accessNote)],
  ['sessions.cancellationPolicy', seed.sessions.map((s) => s.cancellationPolicy)],
  ['sessions.joinInstructions', seed.sessions.map((s) => s.joinInstructions)],
  ['sessions.cancelledReason', seed.sessions.map((s) => s.cancelledReason)],
  ['sessions.level', seed.sessions.map((s) => s.level)],
  ['sessionReschedules.reason', seed.sessionReschedules.map((r) => r.reason)],
  ['sessionReschedules.previousVenue', seed.sessionReschedules.map((r) => r.previousVenue)],
  ['sessionReschedules.newVenue', seed.sessionReschedules.map((r) => r.newVenue)],
  ['sessionScores.feedback', seed.sessionScores.map((s) => s.feedback)],
  ['rsvps.cancelledReason', seed.rsvps.map((r) => r.cancelledReason)],
  ['notifications.subject', seed.notifications.map((n) => n.subject)],
  ['notifications.body', seed.notifications.map((n) => n.body)],
  ['certificates.learnerName', seed.certificates.map((c) => c.learnerName)],
  ['certificates.revokeReason', seed.certificates.map((c) => c.revokeReason)],
  ['cpdLedger.title', seed.cpdLedger.map((c) => c.title)],
  ['externalCertificates.title', seed.externalCertificates.map((c) => c.title)],
  ['externalCertificates.issuer', seed.externalCertificates.map((c) => c.issuer)],
  ['externalCertificates.reason', seed.externalCertificates.map((c) => c.reason)],
  ['approvalRequests.reason', seed.approvalRequests.map((a) => a.reason)],
  [
    'approvalRequests.evidence.note',
    seed.approvalRequests.map((a) => (a.evidence as { note?: string } | null)?.note),
  ],
  [
    'licenceStatus.pendingRequest.reason',
    seed.licenceStatus.map((l) => (l.pendingRequest as { reason?: string } | null)?.reason),
  ],
  ['auditEvents.actorLabel', seed.auditEvents.map((a) => a.actorLabel)],
  ['auditEvents.reason', seed.auditEvents.map((a) => a.reason)],
  ['enrolments.assignmentReason', seed.enrolments.map((e) => e.assignmentReason)],
  ['enrolments.overrideReason', seed.enrolments.map((e) => e.overrideReason)],
  ['reviews.feedback', seed.reviews.map((r) => r.feedback)],
  ['submissions.responseText', seed.submissions.map((s) => s.responseText)],
  [
    'rolePlayAttempts.transcript',
    seed.rolePlayAttempts.flatMap((r) => r.transcript.map((t) => t.text)),
  ],
  [
    'rolePlayAttempts.feedback',
    seed.rolePlayAttempts.flatMap((r) => {
      const f = r.feedback as {
        strength: string
        improve: string
        retry: string
        criteria: { evidence: string; suggestion: string }[]
      }
      return [
        f.strength,
        f.improve,
        f.retry,
        ...f.criteria.flatMap((c) => [c.evidence, c.suggestion]),
      ]
    }),
  ],
  ['contentPackages.formatLabel', seed.contentPackages.map((c) => c.formatLabel)],
  ['crmEvents.error', seed.crmEvents.map((c) => c.error)],
  ['crmMappings.transformation', seed.crmMappings.map((c) => c.transformation)],
  ['pathVersions.changeNote', seed.pathVersions.map((v) => v.changeNote)],
  ['programmes.title', seed.programmes.map((p) => p.title)],
]

describe('Arabic seed copy (L5)', () => {
  for (const [label, values] of FIELDS) {
    test(`${label} has Arabic for every value`, () => {
      const distinct = [...new Set(values.filter((v): v is string => !!v))]
      expect(distinct.length, `${label} is empty in the seed`).toBeGreaterThan(0)
      const missing = distinct.filter((v) => tr(v, 'ar') === v)
      expect(missing).toEqual([])
      const latin = distinct
        .map((v) => tr(v, 'ar').replace(ALLOWED_LATIN, ''))
        .filter((v) => LATIN.test(v))
      expect(latin).toEqual([])
    })
  }

  test('20 sampled generated learner names render fully in Arabic script', () => {
    const generated = seed.profiles.filter((_, i) => i >= 5)
    const step = Math.floor(generated.length / 20)
    const sample = Array.from({ length: 20 }, (_, i) => generated[i * step]?.fullName as string)
    expect(new Set(sample).size).toBe(20)
    for (const name of sample) {
      const arabic = tr(name, 'ar')
      expect(arabic, name).not.toMatch(LATIN)
      expect(arabic.split(' ').length, name).toBeGreaterThanOrEqual(2)
    }
  })

  test('names translate part by part, with "Al" joined to the family name', () => {
    expect(tr('Amal Al Nouri', 'ar')).toBe('أمل النوري')
    expect(tr('Mariam Al Nuaimi', 'ar')).toBe('مريم النعيمي')
    expect(tr('Rafael Sousa', 'ar')).toBe('رافاييل سوزا')
    expect(tr('Priya Menon', 'ar')).toBe('بريا مينون')
    expect(tr('Ali Costa Lima', 'ar')).toBe('علي كوستا ليما')
    expect(tr('Demo Pearl Hospitality', 'ar')).toBe('ضيافة اللؤلؤ التجريبية')
    expect(arabicPersonName('Unknown Person')).toBeNull()
  })

  test('session titles keep the cohort number', () => {
    expect(tr('Handling a changed booking (Cohort 3)', 'ar')).toBe('التعامل مع حجز تغيّر (الدفعة 3)')
    expect(tr('Demo Training Studio, Main studio', 'ar')).toBe(
      'استوديو التدريب التجريبي، الاستوديو الرئيسي',
    )
  })

  test('English is returned unchanged outside Arabic', () => {
    expect(tr('Amal Al Nouri', 'en')).toBe('Amal Al Nouri')
  })
})
