import type { ProgrammeCode } from '@shared/constants'
import { PROGRAMME_LABELS } from '@shared/schemas/admin-labels'
import { reportExportQuery } from '@shared/schemas/admin-reports'
import { cohort } from '../analytics/filters'
import { METRICS } from '../analytics/registry'
import type { Facts } from '../analytics/types'
import { db } from '../api'
import { credentialViews } from '../credentials/lifecycle'
import { toEventView } from '../crm/views'
import { assessmentResultsReport } from '../reports/definitions/assessment-results'
import { settleOffers } from '../rsvps/offers'
import { waitlistEntries } from '../rsvps-waitlist.service'
import type { Built } from './answers'
import { type AnswerLang, DAYS, type Writer, writer } from './lang'

/**
 * Governed answers for the four 29 Oct prompts (SPEC §9). Each reads the same records and
 * helpers as the dashboard and the matching report, states its active filters, and says so plainly
 * when there is nothing to report instead of inventing a figure.
 */

export const EXPIRY_WINDOW_DAYS = 30

const period = (x: Writer, ref: string) =>
  x.ar
    ? `السجلات حتى التاريخ التجريبي، ${ref} (بتوقيت قطر)، بما في ذلك الساعة التجريبية.`
    : `Records up to the demo date, ${ref} (Qatar time), including the demo clock.`
const programmeFilter = (x: Writer, programme: ProgrammeCode | null) => [
  {
    label: x.t('Programme'),
    value: x.t(programme ? PROGRAMME_LABELS[programme] : 'Program A (credentials and sessions)'),
  },
]
const defined = (x: Writer, metric: { label: string; definition: string }) =>
  `${x.t(metric.label)}: ${x.t(metric.definition)}`

const SESSIONS = { one: 'جلسة واحدة', two: 'جلستين', few: 'جلسات', many: 'جلسةً', other: 'جلسة' }
const ENTRIES = {
  one: 'إدخال واحد',
  two: 'إدخالان',
  few: 'إدخالات',
  many: 'إدخالًا',
  other: 'إدخال',
}

export function certificatesExpiring(
  programme: ProgrammeCode | null,
  ref: string,
  lang: AnswerLang = 'en',
): Built {
  const x = writer(lang)
  const { n, t } = x
  const rows = credentialViews()
    .filter(
      (c) =>
        (programme === null || programme === c.programmeCode) &&
        (c.lifecycle === 'active' || c.lifecycle === 'expiring_soon') &&
        c.daysToExpiry !== null &&
        c.daysToExpiry >= 0 &&
        c.daysToExpiry <= EXPIRY_WINDOW_DAYS,
    )
    .sort((a, b) => (a.daysToExpiry ?? 0) - (b.daysToExpiry ?? 0) || a.code.localeCompare(b.code))
  const buckets = [
    { label: '0 to 7 days', from: 0, to: 7 },
    { label: '8 to 14 days', from: 8, to: 14 },
    { label: '15 to 21 days', from: 15, to: 21 },
    { label: '22 to 30 days', from: 22, to: 30 },
  ].map((b) => ({
    label: t(b.label),
    value: rows.filter((r) => (r.daysToExpiry ?? -1) >= b.from && (r.daysToExpiry ?? -1) <= b.to)
      .length,
  }))
  return {
    title: t('Certificates expiring in the next 30 days'),
    prose: x.ar
      ? rows.length === 0
        ? `لا يوجد متعلّم لديه شهادة سارية تنتهي صلاحيتها خلال ${x.count(EXPIRY_WINDOW_DAYS, DAYS)} القادمة من التاريخ التجريبي. لا يُعرض أي رقم بدلًا من التقدير.`
        : `عدد المتعلّمين الذين لديهم شهادة سارية تنتهي صلاحيتها خلال ${x.count(EXPIRY_WINDOW_DAYS, DAYS)}: ${n(rows.length)}. أقربها ${rows[0]?.code} للمتعلّم ${t(rows[0]?.learnerName ?? '')} (${rows[0]?.learnerDisplayId}) بعد ${x.count(rows[0]?.daysToExpiry ?? 0, DAYS)}. افتح كل شهادة في التقارير، الاعتماد لمعرفة حالة التجديد.`
      : rows.length === 0
        ? `No learner has a current certificate expiring within the next ${EXPIRY_WINDOW_DAYS} days of the demo date. Nothing is shown rather than an estimate.`
        : `${n(rows.length)} learner${rows.length === 1 ? ' has' : 's have'} a current certificate expiring within ${EXPIRY_WINDOW_DAYS} days. The soonest is ${rows[0]?.code} for ${rows[0]?.learnerName} (${rows[0]?.learnerDisplayId}) in ${rows[0]?.daysToExpiry} days. Open each credential in Reports, Certification to see renewal status.`,
    chart:
      rows.length === 0
        ? null
        : { type: 'column', label: t('Credentials'), unit: 'count', data: buckets },
    table: {
      columns: [
        { key: 'learner', header: t('Learner') },
        { key: 'credential', header: t('Credential') },
        { key: 'expires', header: t('Expires') },
        { key: 'days', header: t('Days left'), numeric: true },
        { key: 'renewal', header: t('Renewal') },
      ],
      rows: rows.map((c) => ({
        learner: `${t(c.learnerName)} (${c.learnerDisplayId})`,
        credential: c.code,
        expires: c.expiresAt?.slice(0, 10) ?? null,
        days: c.daysToExpiry,
        renewal: t(
          c.nextAction === 'renewal_in_progress'
            ? 'Renewal in progress'
            : c.nextAction === 'renewal_due'
              ? 'Renewal due'
              : 'Not due',
        ),
      })),
    },
    filters: [
      ...programmeFilter(x, programme),
      {
        label: t('Window'),
        value: x.ar
          ? `${x.count(EXPIRY_WINDOW_DAYS, DAYS)} القادمة`
          : `Next ${EXPIRY_WINDOW_DAYS} days`,
      },
      { label: t('States'), value: t('Active or expiring soon (revoked and superseded excluded)') },
    ],
    definition: defined(x, METRICS.certificatesExpiring),
    period: period(x, ref),
    sampleSize: { label: t('Credentials expiring'), value: rows.length },
    records: {
      label: t('View Certification report'),
      report: 'certification',
      search: { rowStatus: 'Expiring soon', sort: 'daysToExpiry', direction: 'asc' },
    },
  }
}

export function programmeAWaitlist(
  programme: ProgrammeCode | null,
  ref: string,
  lang: AnswerLang = 'en',
): Built {
  const x = writer(lang)
  const { n, t } = x
  settleOffers()
  const letter = programme ?? 'A'
  const programmeId = db.programmes.find((p) => p.code === letter)?.id
  const sessionIds = new Set(
    db.sessions.filter((s) => s.programmeId === programmeId).map((s) => s.id),
  )
  const entries = waitlistEntries().filter((e) => sessionIds.has(e.sessionId))
  const learners = new Set(entries.map((e) => e.learnerId)).size
  const bySession = [...new Set(entries.map((e) => e.sessionCode))].map((code) => ({
    label: code,
    value: entries.filter((e) => e.sessionCode === code).length,
  }))
  return {
    title: x.ar
      ? `المتعلّمون في انتظار جلسات ${t(PROGRAMME_LABELS[letter])}`
      : `Learners waiting for Program ${letter} sessions`,
    prose: x.ar
      ? entries.length === 0
        ? `لا يوجد متعلّم في انتظار أي جلسة من جلسات ${t(PROGRAMME_LABELS[letter])} في التاريخ التجريبي.`
        : `عدد المتعلّمين في انتظار جلسات ${t(PROGRAMME_LABELS[letter])}: ${n(learners)}، على ${x.count(bySession.length, SESSIONS)} (${x.count(entries.length, ENTRIES)} في قائمة الانتظار، منها ${n(entries.filter((e) => e.status === 'offered').length)} بعرض مقعد معلّق). لا يُسجَّل المتعلّم المدرج في قائمة الانتظار على أنه حاضر.`
      : entries.length === 0
        ? `No learner is waiting for a Program ${letter} session on the demo date.`
        : `${n(learners)} learner${learners === 1 ? ' is' : 's are'} waiting for Program ${letter} sessions across ${n(bySession.length)} session${bySession.length === 1 ? '' : 's'} (${n(entries.length)} waitlist entr${entries.length === 1 ? 'y' : 'ies'}, ${n(entries.filter((e) => e.status === 'offered').length)} with a seat offer pending). A waitlisted learner is not recorded as attending.`,
    chart:
      entries.length === 0
        ? null
        : { type: 'column', label: t('Waitlist entries'), unit: 'count', data: bySession },
    table: {
      columns: [
        { key: 'session', header: t('Session') },
        { key: 'learner', header: t('Learner') },
        { key: 'position', header: t('Position'), numeric: true },
        { key: 'status', header: t('Status') },
      ],
      rows: entries.map((e) => ({
        session: `${e.sessionCode} ${t(e.sessionTitle)}`,
        learner: `${t(e.name)} (${e.learnerDisplayId})`,
        position: e.position,
        status: t(e.status === 'offered' ? 'Offer pending' : 'Waitlisted'),
      })),
    },
    filters: [
      { label: t('Programme'), value: t(PROGRAMME_LABELS[letter]) },
      { label: t('Sessions'), value: t('Upcoming, published or full') },
      { label: t('Statuses'), value: t('Waitlisted or offer pending') },
    ],
    definition: defined(x, METRICS.waitlistedLearners),
    period: period(x, ref),
    sampleSize: { label: t('Waitlisted learners'), value: learners },
    records: { label: t('View Waitlist report'), report: 'waitlist', search: {} },
  }
}

const LANGUAGES = [
  { key: 'en', label: 'English', cell: 'English' },
  { key: 'ar', label: 'Arabic', cell: 'Arabic' },
] as const

export function assessmentPassRates(facts: Facts, ref: string, lang: AnswerLang = 'en'): Built {
  const x = writer(lang)
  const { n, t } = x
  const query = reportExportQuery.parse({})
  const rows = assessmentResultsReport
    .load({ facts, cohort: cohort(facts, {}), query })
    .filter((r) => r.assessment === 'Post-assessment')
  const decided = rows.filter(
    (r) =>
      r.result === 'Passed' || r.result === 'Not passed' || r.result === 'Attempt limit reached',
  )
  const groups = (['A', 'B'] as const).flatMap((programme) =>
    LANGUAGES.map((language) => {
      const set = decided.filter((r) => r.programme === programme && r.language === language.cell)
      const passed = set.filter((r) => r.result === 'Passed').length
      return {
        programme,
        language,
        decided: set.length,
        passed,
        rate: set.length ? Math.round((passed / set.length) * 1000) / 10 : null,
      }
    }),
  )
  const withData = groups.filter((g) => g.decided > 0)
  const chartData = (['A', 'B'] as const)
    .map((programme) => {
      const point: { label: string } & Record<string, number | string> = {
        label: t(PROGRAMME_LABELS[programme]),
      }
      for (const g of withData.filter((x) => x.programme === programme)) {
        point[g.language.key] = g.rate ?? 0
      }
      return point
    })
    .filter((point) => Object.keys(point).length > 1)
  const overallPassed = decided.filter((r) => r.result === 'Passed').length
  return {
    title: t('Assessment pass rates by programme and language'),
    prose: x.ar
      ? decided.length === 0
        ? 'لا يوجد بعدُ تقييم بعدي بنتيجة محسومة، لذا لا توجد نسبة نجاح للإبلاغ عنها.'
        : `نجح ${n(overallPassed)} من أصل ${n(decided.length)} من التقييمات البعدية المحسومة (${n(Math.round((overallPassed / decided.length) * 1000) / 10)}%). ${withData
            .map(
              (g) =>
                `${t(PROGRAMME_LABELS[g.programme])} باللغة ${t(g.language.label)}: ${g.rate}% من ${n(g.decided)}`,
            )
            .join('؛ ')}. تُعرض التركيبة التي لا محاولات فيها على أنها بلا بيانات، وليس صفرًا.`
      : decided.length === 0
        ? 'No post-assessment has a decided result yet, so there is no pass rate to report.'
        : `${n(overallPassed)} of ${n(decided.length)} decided post-assessments passed (${(Math.round((overallPassed / decided.length) * 1000) / 10).toLocaleString('en-GB')}%). ${withData
            .map(
              (g) =>
                `${PROGRAMME_LABELS[g.programme]} in ${g.language.label}: ${g.rate}% of ${n(g.decided)}`,
            )
            .join('; ')}. A combination with no attempts is shown as no data, not as zero.`,
    chart:
      decided.length === 0
        ? null
        : {
            type: 'grouped',
            unit: 'percent',
            series: LANGUAGES.filter((l) => withData.some((g) => g.language.key === l.key)).map(
              (l) => ({ key: l.key, label: t(l.label) }),
            ),
            data: chartData,
          },
    table: {
      columns: [
        { key: 'programme', header: t('Programme') },
        { key: 'language', header: t('Language') },
        { key: 'decided', header: t('Decided'), numeric: true },
        { key: 'passed', header: t('Passed'), numeric: true },
        { key: 'rate', header: t('Pass rate') },
      ],
      rows: groups.map((g) => ({
        programme: t(PROGRAMME_LABELS[g.programme]),
        language: t(g.language.label),
        decided: g.decided,
        passed: g.passed,
        rate: g.rate === null ? t('No attempts') : `${g.rate}%`,
      })),
    },
    filters: [
      { label: t('Assessment'), value: t('Post-assessment (pre-assessment has no pass gate)') },
      { label: t('Programmes'), value: t('Program A and Program B') },
      { label: t('Language'), value: t('Language of the attempt (default English)') },
    ],
    definition: defined(x, METRICS.assessmentPassRate),
    period: period(x, ref),
    sampleSize: { label: t('Decided post-assessments'), value: decided.length },
    records: {
      label: t('View Assessment results'),
      report: 'assessment-results',
      search: { search: 'Post-assessment' },
    },
  }
}

export function crmFailedEvents(ref: string, lang: AnswerLang = 'en'): Built {
  const x = writer(lang)
  const { n, t } = x
  const codes = new Set<string>()
  const events = db.crmEvents
    .filter((e) => e.status === 'failed' || e.status === 'conflict')
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt) || b.eventId.localeCompare(a.eventId))
  const failed = events.filter((e) => e.status === 'failed').length
  const conflict = events.length - failed
  return {
    title: t('CRM events that failed'),
    prose: x.ar
      ? events.length === 0
        ? 'لم يفشل أي حدث CRM محاكى، ولا يحتاج أي حدث إلى مراجعة الربط.'
        : `عدد أحداث CRM المحاكاة التي تحتاج إلى إجراء: ${n(events.length)}؛ منها ${n(failed)} فاشلة و${n(conflict)} معلّقة بسبب تعارض. ${events[0]?.eventId}: ${events[0]?.error ? t(events[0].error) : 'لا يوجد خطأ مسجّل.'} استخدم «إعادة المحاولة» أو «حل الربط» في التكاملات والأمان. لا تُنشئ إعادة المحاولة أبدًا متعلّمًا أو تسجيلًا أو شهادة ثانية.`
      : events.length === 0
        ? 'No simulated CRM event has failed or needs a mapping review.'
        : `${n(events.length)} simulated CRM event${events.length === 1 ? ' needs' : 's need'} attention: ${n(failed)} failed and ${n(conflict)} held as a conflict. ${events[0]?.eventId}: ${events[0]?.error ?? 'no error recorded'} Use Retry or Resolve mapping in Integrations and Security. Retrying never creates a second learner, enrolment or certificate.`,
    chart:
      events.length === 0
        ? null
        : {
            type: 'column',
            label: t('Events'),
            unit: 'count',
            data: [
              { label: t('Failed'), value: failed },
              { label: t('Conflict'), value: conflict },
            ],
          },
    table: {
      columns: [
        { key: 'event', header: t('Event') },
        { key: 'entity', header: t('Entity') },
        { key: 'direction', header: t('Direction') },
        { key: 'status', header: t('Status') },
        { key: 'attempts', header: t('Attempts'), numeric: true },
        { key: 'error', header: t('Error') },
      ],
      rows: events.map((e) => {
        const view = toEventView(e, codes)
        return {
          event: e.eventId,
          entity: t(e.type.charAt(0).toUpperCase() + e.type.slice(1)),
          direction: t(view.source === 'CRM' ? 'CRM to LMS' : 'LMS to CRM'),
          status: t(e.status === 'failed' ? 'Failed' : 'Conflict'),
          attempts: e.attempts,
          error: e.error ? t(e.error) : e.error,
        }
      }),
    },
    filters: [
      { label: t('Statuses'), value: t('Failed or conflict') },
      { label: t('Source'), value: t('Simulated CRM (no network call)') },
    ],
    definition: defined(x, METRICS.crmFailedEvents),
    period: period(x, ref),
    sampleSize: { label: t('Events needing attention'), value: events.length },
    records: {
      label: t('View CRM sync status'),
      report: 'crm-sync',
      search: { rowStatus: 'Failed' },
    },
  }
}
