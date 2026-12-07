import type { ProgrammeCode } from '@shared/constants'
import { THRESHOLDS } from '@shared/constants'
import type { AnalyticsAnswer } from '@shared/schemas/admin-ai'
import { labelOf, ORGANISATION_TYPE_LABELS, PROGRAMME_LABELS } from '@shared/schemas/admin-labels'
import { cohort } from '../analytics/filters'
import * as m from '../analytics/metrics'
import { METRICS } from '../analytics/registry'
import type { EnrolmentFact, Facts } from '../analytics/types'
import {
  assessmentPassRates,
  certificatesExpiring,
  crmFailedEvents,
  programmeAWaitlist,
} from './answers-29oct'
import type { Intent } from './intents'
import { type AnswerLang, DAYS, type Writer, writer } from './lang'

/** The parts of an answer an intent builder decides; the controller adds id, time and labels. */
export type Built = Pick<
  AnalyticsAnswer,
  | 'title'
  | 'prose'
  | 'chart'
  | 'table'
  | 'filters'
  | 'definition'
  | 'period'
  | 'sampleSize'
  | 'records'
>

function programmeFilter(x: Writer, programme: ProgrammeCode | null) {
  return programme ? [{ label: x.t('Programme'), value: x.t(PROGRAMME_LABELS[programme]) }] : []
}

const allTime = (x: Writer, ref: string) =>
  x.ar
    ? `كل النشاط المُدرج والمسجّل حتى تاريخ التقرير التجريبي، ${ref} (بتوقيت قطر).`
    : `All seeded and recorded activity up to the demo reporting date, ${ref} (Qatar time).`

/** "Metric: definition" in the language. */
const defined = (x: Writer, metric: { label: string; definition: string }) =>
  `${x.t(metric.label)}: ${x.t(metric.definition)}`

/** Noun forms for Arabic counts used in prose. */
const TRAINERS = {
  one: 'مدرّب واحد',
  two: 'مدرّبان',
  few: 'مدرّبين',
  many: 'مدرّبًا',
  other: 'مدرّب',
}
const SUBMISSIONS = {
  one: 'تسليم واحد',
  two: 'تسليمان',
  few: 'تسليمات',
  many: 'تسليمًا',
  other: 'تسليم',
}

/** Minimum enrolments for an organisation to be ranked, so a tiny base cannot top a list. */
const MIN_ORG_SAMPLE = 15

/**
 * Builds one intent's answer in `lang`. Figures are computed once from the facts; only the words
 * change with the language, so an Arabic answer carries the same numbers as the English one.
 */
export function build(
  intent: Intent,
  programme: ProgrammeCode | null,
  facts: Facts,
  ref: string,
  lang: AnswerLang = 'en',
): Built {
  const x = writer(lang)
  const { n, t } = x
  const pctText = x.pct
  const signed = x.signed
  const rows = cohort(facts, programme ? { programme } : {})
  const period = allTime(x, ref)

  switch (intent) {
    case 'certificates_expiring':
      return certificatesExpiring(programme, ref, lang)
    case 'program_a_waitlist':
      return programmeAWaitlist(programme, ref, lang)
    case 'assessment_pass_rates':
      return assessmentPassRates(facts, ref, lang)
    case 'crm_failed_events':
      return crmFailedEvents(ref, lang)
    case 'programme_distribution': {
      const all = cohort(facts, {})
      const dist = m.distribution(all)
      const parts = dist.map((d) =>
        x.ar
          ? `${t(PROGRAMME_LABELS[d.programme])}: ${n(d.enrolments)}`
          : `${PROGRAMME_LABELS[d.programme]} has ${n(d.enrolments)}`,
      )
      return {
        title: t('Learners by programme'),
        prose: x.ar
          ? `يبلغ عدد المتعلّمين الفريدين ${n(m.uniqueLearners(all))}، وعدد التسجيلات في البرامج ${n(all.length)}. ${x.list(parts)}.`
          : `There are ${n(m.uniqueLearners(all))} unique learners and ${n(all.length)} programme enrolments. ${x.list(parts)}.`,
        chart: {
          type: 'column',
          label: t('Enrolments'),
          unit: 'count',
          data: dist.map((d) => ({ label: t(PROGRAMME_LABELS[d.programme]), value: d.enrolments })),
        },
        table: {
          columns: [
            { key: 'programme', header: t('Programme') },
            { key: 'enrolments', header: t('Enrolments'), numeric: true },
            { key: 'learners', header: t('Unique learners'), numeric: true },
            { key: 'share', header: t('Share of enrolments'), numeric: true },
          ],
          rows: dist.map((d) => ({
            programme: t(PROGRAMME_LABELS[d.programme]),
            enrolments: d.enrolments,
            learners: d.learners,
            share: pctText(all.length ? Math.round((d.enrolments / all.length) * 1000) / 10 : 0),
          })),
        },
        filters: [{ label: t('Cohort'), value: t('All programmes') }],
        definition: `${defined(x, METRICS.enrolments)} ${defined(x, METRICS.uniqueLearners)}`,
        period,
        sampleSize: { label: t('Enrolments'), value: all.length },
        records: { label: t('View all learners'), report: 'learners', search: {} },
      }
    }

    case 'lowest_completion_orgs': {
      const ranked = m
        .organisationCompletion(rows)
        .filter((o) => o.enrolments >= MIN_ORG_SAMPLE)
        .sort((a, b) => a.rate - b.rate || b.enrolments - a.enrolments)
      const bottom = ranked.slice(0, 5)
      const first = bottom[0]
      return {
        title: t('Lowest completion rate by organisation'),
        prose: !first
          ? t('No organisation has enough enrolments to rank.')
          : x.ar
            ? `${t(first.organisationName)} لديها أدنى معدل إكمال بنسبة ${pctText(first.rate)} (${n(first.completed)} مكتملة من أصل ${n(first.enrolments)} من التسجيلات). ${bottom
                .slice(1, 3)
                .map((o) => `تليها ${t(o.organisationName)} بنسبة ${pctText(o.rate)}`)
                .join('؛ ')}. لا تُصنَّف الجهات التي لديها أقل من ${MIN_ORG_SAMPLE} تسجيلًا.`
            : `${first.organisationName} has the lowest completion rate at ${pctText(first.rate)} (${n(first.completed)} of ${n(first.enrolments)} enrolments). ${bottom
                .slice(1, 3)
                .map((o) => `${o.organisationName} follows at ${pctText(o.rate)}`)
                .join(
                  '; ',
                )}. Organisations with fewer than ${MIN_ORG_SAMPLE} enrolments are not ranked.`,
        chart: {
          type: 'bar',
          label: t('Completion rate'),
          unit: 'percent',
          data: bottom.map((o) => ({ label: t(o.organisationName), value: o.rate })),
        },
        table: {
          columns: [
            { key: 'organisation', header: t('Organisation') },
            { key: 'type', header: t('Type') },
            { key: 'enrolments', header: t('Enrolments'), numeric: true },
            { key: 'completed', header: t('Completed'), numeric: true },
            { key: 'rate', header: t('Completion rate'), numeric: true },
          ],
          rows: bottom.map((o) => ({
            organisation: t(o.organisationName),
            type: x.maybe(labelOf(ORGANISATION_TYPE_LABELS, o.organisationType)),
            enrolments: o.enrolments,
            completed: o.completed,
            rate: pctText(o.rate),
          })),
        },
        filters: [
          ...programmeFilter(x, programme),
          {
            label: t('Minimum sample'),
            value: x.ar
              ? `${MIN_ORG_SAMPLE} تسجيلًا لكل جهة`
              : `${MIN_ORG_SAMPLE} enrolments per organisation`,
          },
        ],
        definition: defined(x, METRICS.completionRate),
        period,
        sampleSize: {
          label: t('Enrolments in ranked organisations'),
          value: ranked.reduce((sum, o) => sum + o.enrolments, 0),
        },
        records: first
          ? {
              label: x.ar
                ? `عرض متعلّمي ${t(first.organisationName)}`
                : `View ${first.organisationName} learners`,
              report: 'learners',
              search: { organisationId: first.organisationId, ...(programme ? { programme } : {}) },
            }
          : null,
      }
    }

    case 'pre_post': {
      const code = programme ?? 'B'
      const subset = cohort(facts, { programme: code })
      const imp = m.improvement(subset)
      const o = imp.overall
      return {
        title: x.ar
          ? `الدرجات القبلية والبعدية، ${t(PROGRAMME_LABELS[code])}`
          : `Pre and post scores, ${PROGRAMME_LABELS[code]}`,
        prose: x.ar
          ? o.n === 0
            ? `لا توجد بعدُ درجات قبلية وبعدية مقترنة في ${t(PROGRAMME_LABELS[code])}.`
            : `عدد متعلّمي ${t(PROGRAMME_LABELS[code])} الذين لديهم درجة قبلية وبعدية مقترنة: ${n(o.n)}. بلغ متوسط درجاتهم ${o.pre} قبل التعلّم و${o.post} بعده، أي بزيادة ${signed(o.gain)} نقطة مئوية (إصدار التقييم ${o.versions.join('، ')}). أكبر زيادة في الكفايات كانت في ${t([...imp.competencies].sort((a, b) => b.gain - a.gain)[0]?.label ?? '') || 'غير متاح'}.`
          : o.n === 0
            ? `${PROGRAMME_LABELS[code]} has no paired pre and post scores yet.`
            : `${n(o.n)} ${PROGRAMME_LABELS[code]} learners have a paired pre and post score. They averaged ${o.pre} before and ${o.post} after: a gain of ${signed(o.gain)} percentage points (assessment version ${o.versions.join(', ')}). The largest competency gain is ${[...imp.competencies].sort((a, b) => b.gain - a.gain)[0]?.label ?? 'not available'}.`,
        chart: {
          type: 'grouped',
          unit: 'percent',
          series: [
            { key: 'pre', label: t('Pre') },
            { key: 'post', label: t('Post') },
          ],
          data: imp.competencies.map((c) => ({ label: t(c.label), pre: c.pre, post: c.post })),
        },
        table: {
          columns: [
            { key: 'competency', header: t('Competency') },
            { key: 'pre', header: t('Pre average'), numeric: true },
            { key: 'post', header: t('Post average'), numeric: true },
            { key: 'gain', header: t('Gain (pp)'), numeric: true },
          ],
          rows: [
            ...imp.competencies.map((c) => ({
              competency: t(c.label),
              pre: pctText(c.pre),
              post: pctText(c.post),
              gain: signed(c.gain),
            })),
            {
              competency: t('Overall score'),
              pre: pctText(o.pre),
              post: pctText(o.post),
              gain: signed(o.gain),
            },
          ],
        },
        filters: [
          { label: t('Programme'), value: t(PROGRAMME_LABELS[code]) },
          {
            label: t('Assessment version'),
            value: o.versions.join(x.ar ? '، ' : ', ') || 'v1 / v1',
          },
        ],
        definition: defined(x, METRICS.improvement),
        period,
        sampleSize: { label: t('Paired learners'), value: o.n },
        records: {
          label: t('View assessment records'),
          report: 'assessments',
          search: { programme: code },
        },
      }
    }

    case 'trainers_unmarked': {
      const backlog = m.markingBacklog(facts, rows).filter((b) => b.submissions > 0)
      const total = backlog.reduce((sum, b) => sum + b.submissions, 0)
      const top = backlog[0]
      return {
        title: t('Trainers with unmarked assignments'),
        prose: !top
          ? t('No trainer has unmarked assignments.')
          : x.ar
            ? `${x.count(backlog.length, TRAINERS)} لديهم مهام غير مصحّحة، بإجمالي ${x.count(total, SUBMISSIONS)}. لدى ${t(top.trainerName)} العدد الأكبر (${n(top.submissions)}، وأقدمها ينتظر منذ ${x.count(top.oldestDays, DAYS)}). ${x.count(
                backlog.reduce((s, b) => s + b.overdue, 0),
                SUBMISSIONS,
              )} انتظرت أكثر من ${x.count(THRESHOLDS.markingOverdueDays, DAYS)}.`
            : `${backlog.length} trainers have unmarked assignments: ${n(total)} submissions in total. ${top.trainerName} has the most (${top.submissions}, oldest waiting ${top.oldestDays} days). ${n(backlog.reduce((s, b) => s + b.overdue, 0))} submissions have waited more than ${THRESHOLDS.markingOverdueDays} days.`,
        chart: {
          type: 'bar',
          label: t('Unmarked submissions'),
          unit: 'count',
          data: backlog.map((b) => ({ label: t(b.trainerName), value: b.submissions })),
        },
        table: {
          columns: [
            { key: 'trainer', header: t('Trainer') },
            { key: 'submissions', header: t('Unmarked'), numeric: true },
            {
              key: 'overdue',
              header: x.ar
                ? `أكثر من ${x.count(THRESHOLDS.markingOverdueDays, DAYS)}`
                : `Over ${THRESHOLDS.markingOverdueDays} days`,
              numeric: true,
            },
            { key: 'oldest', header: t('Oldest wait (days)'), numeric: true },
            { key: 'drafts', header: t('Draft session scores'), numeric: true },
          ],
          rows: backlog.map((b) => ({
            trainer: `${t(b.trainerName)} (${b.trainerCode})`,
            submissions: b.submissions,
            overdue: b.overdue,
            oldest: b.oldestDays,
            drafts: b.draftScores,
          })),
        },
        filters: programmeFilter(x, programme),
        definition: defined(x, METRICS.pendingAssessments),
        period,
        sampleSize: { label: t('Unmarked submissions'), value: total },
        records: {
          label: t('View pending submissions'),
          report: 'assignments',
          search: { view: 'pending', ...(programme ? { programme } : {}) },
        },
      }
    }

    case 'attendance_by_format': {
      const byFormat = m.attendanceByFormat(facts, rows)
      const overall = m.attendanceRate(facts, rows)
      return {
        title: t('Attendance by delivery format'),
        prose: x.ar
          ? `تبلغ نسبة الحضور الإجمالية ${pctText(overall.rate)} (${n(overall.present)} من أصل ${n(overall.due)} من الحجوزات المستحقة). ${byFormat
              .map((f) => `${t(f.label)}: ${pctText(f.rate)} من ${n(f.due)}`)
              .join('. ')}. الجلسات الملغاة مستثناة.`
          : `Overall attendance is ${pctText(overall.rate)} (${n(overall.present)} of ${n(overall.due)} due bookings). ${byFormat
              .map((f) => `${f.label}: ${pctText(f.rate)} of ${n(f.due)}`)
              .join('. ')}. Cancelled sessions are excluded.`,
        chart: {
          type: 'column',
          label: t('Attendance rate'),
          unit: 'percent',
          data: byFormat.map((f) => ({ label: t(f.label), value: f.rate })),
        },
        table: {
          columns: [
            { key: 'format', header: t('Format') },
            { key: 'due', header: t('Due bookings'), numeric: true },
            { key: 'present', header: t('Attended or late'), numeric: true },
            { key: 'absent', header: t('Absent'), numeric: true },
            { key: 'excused', header: t('Excused'), numeric: true },
            { key: 'rate', header: t('Attendance rate'), numeric: true },
          ],
          rows: byFormat.map((f) => ({
            format: t(f.label),
            due: f.due,
            present: f.present,
            absent: f.absent,
            excused: f.excused,
            rate: pctText(f.rate),
          })),
        },
        filters: programmeFilter(x, programme),
        definition: defined(x, METRICS.attendanceRate),
        period: x.ar
          ? `الجلسات التي بدأت حتى تاريخ التقرير التجريبي (${ref}).`
          : `Sessions that have started by the demo reporting date (${ref}).`,
        sampleSize: { label: t('Due bookings'), value: overall.due },
        records: { label: t('View sessions and attendance'), report: 'sessions', search: {} },
      }
    }

    case 'a_certification_ready': {
      const a = cohort(facts, { programme: 'A' })
      const meetsAll = (row: EnrolmentFact) =>
        (row.foundation?.score ?? 0) >= THRESHOLDS.foundationQuizPass &&
        row.completedUnits.has('C06') &&
        row.submission?.status === 'approved' &&
        (row.submission.reviewScore ?? 0) >= THRESHOLDS.assignmentPass &&
        (row.post?.score ?? 0) >= THRESHOLDS.finalAssessmentPass
      const certified = a.filter((row) => row.certificateIssued).length
      const ready = a.filter((row) => !row.certificateIssued && meetsAll(row))
      const awaiting = a.filter(
        (row) => !row.certificateIssued && !meetsAll(row) && m.isPendingMarking(row),
      )
      const earlier = a.length - certified - ready.length - awaiting.length
      return {
        title: t('Program A certification readiness'),
        prose: x.ar
          ? `عدد متعلّمي البرنامج A الذين استوفوا جميع شروط الاعتماد وأصبحوا جاهزين لإصدار الشهادة: ${n(ready.length)}. ويبعد ${n(awaiting.length)} من المتعلّمين خطوة واحدة فقط: مهمتهم العملية بانتظار مراجعة المدرّب. ويحمل ${n(certified)} من المتعلّمين شهادة صادرة بالفعل. لا يمنح البرنامجان B وC شهادات.`
          : `${n(ready.length)} Program A learners meet every certification condition and are ready for a certificate. ${n(awaiting.length)} more are one step away: their practical assignment is awaiting a trainer's review. ${n(certified)} already hold an issued certificate. Programs B and C do not certify.`,
        chart: {
          type: 'column',
          label: t('Program A enrolments'),
          unit: 'count',
          data: [
            { label: t('Certified'), value: certified },
            { label: t('Ready to issue'), value: ready.length },
            { label: t('Awaiting review'), value: awaiting.length },
            { label: t('Earlier stages'), value: earlier },
          ],
        },
        table: {
          columns: [
            { key: 'learner', header: t('Learner') },
            { key: 'state', header: t('Readiness') },
            { key: 'next', header: t('Remaining step') },
          ],
          rows: [...ready, ...awaiting].slice(0, 12).map((row) => ({
            learner: `${t(row.learnerName)} (${row.learnerCode})`,
            state: t(meetsAll(row) ? 'Ready to issue' : 'Awaiting review'),
            next: t(meetsAll(row) ? 'Issue certificate' : 'Assignment review'),
          })),
        },
        filters: [{ label: t('Programme'), value: t('Program A') }],
        definition: x.ar
          ? `جاهز = اختبار التأسيس ${THRESHOLDS.foundationQuizPass}+، واجتياز الجلسة بقيادة المدرّب، واعتماد المهمة العملية بدرجة ${THRESHOLDS.assignmentPass}+، والتقييم النهائي ${THRESHOLDS.finalAssessmentPass}+، دون شهادة صادرة. ${defined(x, METRICS.certificates)}`
          : `Ready = foundation quiz ${THRESHOLDS.foundationQuizPass}+, trainer-led session passed, practical assignment approved at ${THRESHOLDS.assignmentPass}+ and final assessment ${THRESHOLDS.finalAssessmentPass}+, with no issued certificate. ${METRICS.certificates.label}: ${METRICS.certificates.definition}`,
        period,
        sampleSize: { label: t('Program A enrolments'), value: a.length },
        records: {
          label: t('View Program A awaiting review'),
          report: 'program-a',
          search: { rowStatus: 'Awaiting review' },
        },
      }
    }

    case 'inactive_two_weeks': {
      const inactive = m.inactiveLearners(rows, facts.asOf)
      const byProgramme = m.PROGRAMMES.map((code) => ({
        label: t(PROGRAMME_LABELS[code]),
        value: inactive.filter((i) => i.row.programme === code).length,
      })).filter((d) => d.value > 0)
      return {
        title: t('Learners inactive for two weeks'),
        prose: x.ar
          ? `${n(inactive.length)} من المتعلّمين ذوي التسجيل المفتوح لم يُسجَّل لهم أي نشاط منذ ${x.count(THRESHOLDS.inactiveLearnerDays, DAYS)} أو أكثر. ${byProgramme.map((d) => `${d.label}: ${n(d.value)}`).join('، ')}. أطول انقطاع ${x.count(inactive[0]?.days ?? 0, DAYS)}.`
          : `${n(inactive.length)} learners with an open enrolment have had no recorded activity for ${THRESHOLDS.inactiveLearnerDays} days or more. ${byProgramme.map((d) => `${d.label}: ${n(d.value)}`).join(', ')}. The longest gap is ${inactive[0]?.days ?? 0} days.`,
        chart: { type: 'column', label: t('Inactive learners'), unit: 'count', data: byProgramme },
        table: {
          columns: [
            { key: 'learner', header: t('Learner') },
            { key: 'programme', header: t('Programme') },
            { key: 'stage', header: t('Current stage') },
            { key: 'days', header: t('Days inactive'), numeric: true },
          ],
          rows: inactive.slice(0, 12).map(({ row, days }) => ({
            learner: `${t(row.learnerName)} (${row.learnerCode})`,
            programme: t(PROGRAMME_LABELS[row.programme]),
            stage: x.maybe(row.currentStage),
            days,
          })),
        },
        filters: programmeFilter(x, programme),
        definition: defined(x, METRICS.inactiveLearners),
        period: x.ar
          ? `النشاط حتى تاريخ التقرير التجريبي (${ref}).`
          : `Activity up to the demo reporting date (${ref}).`,
        sampleSize: { label: t('Inactive learners'), value: inactive.length },
        records: {
          label: t('View inactive learners'),
          report: 'learners',
          search: { view: 'inactive', ...(programme ? { programme } : {}) },
        },
      }
    }

    case 'best_by_score': {
      const scored = rows
        .filter((row) => row.post)
        .sort(
          (a, b) =>
            (b.post?.score ?? 0) - (a.post?.score ?? 0) ||
            a.learnerCode.localeCompare(b.learnerCode),
        )
      const top = scored.filter((row) => row.post?.score === scored[0]?.post?.score)
      return {
        title: t('Best assessment scores'),
        prose: x.ar
          ? `${n(top.length)} من المتعلّمين يتشاركون أعلى درجة في التقييم البعدي وهي ${scored[0]?.post?.score ?? 0}. ويبلغ متوسط الدرجة البعدية لدى ${n(scored.length)} من المتعلّمين ${m.improvement(scored).overall.post}.`
          : `${n(top.length)} learners share the top post-assessment score of ${scored[0]?.post?.score ?? 0}. The average post score across ${n(scored.length)} learners is ${m.improvement(scored).overall.post}.`,
        chart: {
          type: 'column',
          label: t('Learners'),
          unit: 'count',
          data: [100, 80, 60, 40, 20, 0].map((score) => ({
            label: x.ar ? `الدرجة ${score}` : `Score ${score}`,
            value: scored.filter((row) => row.post?.score === score).length,
          })),
        },
        table: {
          columns: [
            { key: 'learner', header: t('Learner') },
            { key: 'programme', header: t('Programme') },
            { key: 'post', header: t('Post score'), numeric: true },
          ],
          rows: scored.slice(0, 10).map((row) => ({
            learner: `${t(row.learnerName)} (${row.learnerCode})`,
            programme: t(PROGRAMME_LABELS[row.programme]),
            post: row.post?.score ?? null,
          })),
        },
        filters: programmeFilter(x, programme),
        definition: t('Latest submitted post-assessment score (percent) per enrolment.'),
        period,
        sampleSize: { label: t('Learners with a post score'), value: scored.length },
        records: {
          label: t('View assessment records'),
          report: 'assessments',
          search: { sort: 'score', direction: 'desc' },
        },
      }
    }

    case 'best_by_completion': {
      const ranked = m
        .organisationCompletion(rows)
        .filter((o) => o.enrolments >= MIN_ORG_SAMPLE)
        .sort((a, b) => b.rate - a.rate || b.enrolments - a.enrolments)
        .slice(0, 5)
      return {
        title: t('Highest completion rate by organisation'),
        prose: !ranked[0]
          ? t('No organisation has enough enrolments to rank.')
          : x.ar
            ? `تتصدّر ${t(ranked[0].organisationName)} بمعدل إكمال ${pctText(ranked[0].rate)} (${n(ranked[0].completed)} من أصل ${n(ranked[0].enrolments)}). لا تُصنَّف الجهات التي لديها أقل من ${MIN_ORG_SAMPLE} تسجيلًا.`
            : `${ranked[0].organisationName} leads with ${pctText(ranked[0].rate)} completion (${n(ranked[0].completed)} of ${n(ranked[0].enrolments)}). Organisations with fewer than ${MIN_ORG_SAMPLE} enrolments are not ranked.`,
        chart: {
          type: 'bar',
          label: t('Completion rate'),
          unit: 'percent',
          data: ranked.map((o) => ({ label: t(o.organisationName), value: o.rate })),
        },
        table: {
          columns: [
            { key: 'organisation', header: t('Organisation') },
            { key: 'enrolments', header: t('Enrolments'), numeric: true },
            { key: 'completed', header: t('Completed'), numeric: true },
            { key: 'rate', header: t('Completion rate'), numeric: true },
          ],
          rows: ranked.map((o) => ({
            organisation: t(o.organisationName),
            enrolments: o.enrolments,
            completed: o.completed,
            rate: pctText(o.rate),
          })),
        },
        filters: [
          ...programmeFilter(x, programme),
          {
            label: t('Minimum sample'),
            value: x.ar ? `${MIN_ORG_SAMPLE} تسجيلًا` : `${MIN_ORG_SAMPLE} enrolments`,
          },
        ],
        definition: defined(x, METRICS.completionRate),
        period,
        sampleSize: {
          label: t('Enrolments in ranked organisations'),
          value: ranked.reduce((s, o) => s + o.enrolments, 0),
        },
        records: {
          label: t('View completed enrolments'),
          report: 'learners',
          search: { rowStatus: 'Completed' },
        },
      }
    }

    case 'best_by_improvement': {
      const pairs = rows
        .filter(m.hasPair)
        .map((row) => ({ row, gain: (row.post?.score ?? 0) - (row.pre?.score ?? 0) }))
        .sort((a, b) => b.gain - a.gain || a.row.learnerCode.localeCompare(b.row.learnerCode))
      const best = pairs[0]?.gain ?? 0
      const leaders = pairs.filter((p) => p.gain === best)
      return {
        title: t('Largest improvement'),
        prose: x.ar
          ? `${n(leaders.length)} من المتعلّمين يتشاركون أكبر زيادة وهي ${signed(best)} نقطة مئوية بين التقييمين القبلي والبعدي${leaders.some((l) => l.row.learnerCode === 'L0005') ? `، ومنهم ${t('Sara Mansour')} (من 60 إلى 100)` : ''}. ويبلغ متوسط الزيادة لدى ${n(pairs.length)} من المتعلّمين ذوي الدرجات المقترنة ${signed(m.improvement(pairs.map((p) => p.row)).overall.gain)} نقطة.`
          : `${n(leaders.length)} learners share the largest gain of ${signed(best)} percentage points between pre and post${leaders.some((l) => l.row.learnerCode === 'L0005') ? ', including Sara Mansour (60 to 100)' : ''}. The average gain across ${n(pairs.length)} paired learners is ${signed(m.improvement(pairs.map((p) => p.row)).overall.gain)} points.`,
        chart: {
          type: 'column',
          label: t('Learners'),
          unit: 'count',
          data: [80, 60, 40, 20, 0].map((gain) => ({
            label: x.ar ? `${signed(gain)} نقطة` : `${signed(gain)} pp`,
            value: pairs.filter((p) => p.gain === gain).length,
          })),
        },
        table: {
          columns: [
            { key: 'learner', header: t('Learner') },
            { key: 'programme', header: t('Programme') },
            { key: 'pre', header: t('Pre'), numeric: true },
            { key: 'post', header: t('Post'), numeric: true },
            { key: 'gain', header: t('Gain (pp)'), numeric: true },
          ],
          rows: pairs.slice(0, 10).map((p) => ({
            learner: `${t(p.row.learnerName)} (${p.row.learnerCode})`,
            programme: t(PROGRAMME_LABELS[p.row.programme]),
            pre: p.row.pre?.score ?? null,
            post: p.row.post?.score ?? null,
            gain: signed(p.gain),
          })),
        },
        filters: programmeFilter(x, programme),
        definition: defined(x, METRICS.improvement),
        period,
        sampleSize: { label: t('Paired learners'), value: pairs.length },
        records: {
          label: t('View assessment records'),
          report: 'assessments',
          search: { sort: 'improvement', direction: 'desc' },
        },
      }
    }
  }
}
