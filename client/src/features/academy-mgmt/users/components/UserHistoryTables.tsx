import { CalendarX2, ClipboardX, FileX2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '@/components/ui/empty-state'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { tr } from '@/i18n/localised'
import { StatusPill } from '../../hub/components/StatusPill'
import { TableFrame } from '../../hub/components/TableFrame'
import { humanise, qDate, qDateTime } from '../../hub/utils/format'
import type { UserDetail } from '../queries/users.queries'
import { userLabel } from '../utils/status'

export function AssessmentHistory({ rows }: { rows: UserDetail['assessments'] }) {
  const { t, i18n } = useTranslation('mgmt')
  if (rows.length === 0)
    return (
      <EmptyState
        icon={ClipboardX}
        title={t('users.history.assessmentsEmptyTitle')}
        description={t('users.history.assessmentsEmptyBody')}
      />
    )
  return (
    <TableFrame label={t('users.history.assessmentsLabel')}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('users.history.colAssessment')}</TableHead>
            <TableHead>{t('users.history.colProgramme')}</TableHead>
            <TableHead>{t('users.history.colVersion')}</TableHead>
            <TableHead>{t('users.history.colAttempt')}</TableHead>
            <TableHead className="text-end">{t('users.history.colScore')}</TableHead>
            <TableHead>{t('users.history.colResult')}</TableHead>
            <TableHead>{t('users.history.colSubmitted')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((a) => {
            const passed = a.passPercent !== null && a.score !== null && a.score >= a.passPercent
            return (
              <TableRow key={a.id}>
                <TableCell className="font-medium">{tr(a.title, i18n.language)}</TableCell>
                <TableCell>{t('users.programme.code', { code: a.programme })}</TableCell>
                <TableCell className="tabular-nums">{a.version}</TableCell>
                <TableCell className="tabular-nums">{a.attemptNo}</TableCell>
                <TableCell className="text-end font-display text-lg tabular-nums">
                  {a.score ?? t('users.history.pending')}
                </TableCell>
                <TableCell>
                  {a.passPercent === null ? (
                    <StatusPill tone="info">{t('users.history.baseline')}</StatusPill>
                  ) : passed ? (
                    <StatusPill tone="good">{t('users.history.passed')}</StatusPill>
                  ) : (
                    <StatusPill tone="warn">
                      {t('users.history.below', { mark: a.passPercent })}
                    </StatusPill>
                  )}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {qDate(a.submittedAt)}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </TableFrame>
  )
}

const RSVP_TONE = {
  confirmed: 'good',
  waitlisted: 'warn',
  cancelled: 'muted',
  moved: 'info',
  offered: 'info',
} as const
const ATTEND_TONE = {
  attended: 'good',
  late: 'warn',
  absent: 'bad',
  excused: 'muted',
  pending: 'info',
} as const

export function BookingHistory({ rows }: { rows: UserDetail['bookings'] }) {
  const { t, i18n } = useTranslation('mgmt')
  const lang = i18n.language
  if (rows.length === 0)
    return (
      <EmptyState
        icon={CalendarX2}
        title={t('users.history.bookingsEmptyTitle')}
        description={t('users.history.bookingsEmptyBody')}
      />
    )
  return (
    <TableFrame label={t('users.history.bookingsLabel')}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('users.history.colSession')}</TableHead>
            <TableHead>{t('users.history.colTrainer')}</TableHead>
            <TableHead>{t('users.history.colDateTime')}</TableHead>
            <TableHead>{t('users.history.colFormat')}</TableHead>
            <TableHead>{t('users.history.colBooking')}</TableHead>
            <TableHead>{t('users.history.colAttendance')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((b) => (
            <TableRow key={b.id}>
              <TableCell>
                <p className="font-medium">{tr(b.sessionTitle, lang)}</p>
                <p className="text-xs text-muted-foreground">{b.sessionCode}</p>
              </TableCell>
              <TableCell className="text-sm">{tr(b.trainer, lang)}</TableCell>
              <TableCell className="text-sm tabular-nums">{qDateTime(b.startsAt)}</TableCell>
              <TableCell className="text-sm">
                {b.format === 'online'
                  ? t('users.history.liveOnline')
                  : t('users.history.inPerson')}
              </TableCell>
              <TableCell>
                <StatusPill tone={RSVP_TONE[b.status]}>
                  {userLabel('rsvp', b.status, humanise(b.status))}
                  {b.waitlistPosition ? ` #${b.waitlistPosition}` : ''}
                </StatusPill>
              </TableCell>
              <TableCell>
                {b.attendance ? (
                  <StatusPill tone={ATTEND_TONE[b.attendance]}>
                    {userLabel('attendance', b.attendance, humanise(b.attendance))}
                  </StatusPill>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    {t('users.history.notYetDue')}
                  </span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableFrame>
  )
}

const SUB_TONE = {
  submitted: 'info',
  under_review: 'warn',
  returned: 'bad',
  approved: 'good',
} as const

export function SubmissionHistory({ rows }: { rows: UserDetail['submissions'] }) {
  const { t, i18n } = useTranslation('mgmt')
  const lang = i18n.language
  if (rows.length === 0)
    return (
      <EmptyState
        icon={FileX2}
        title={t('users.history.submissionsEmptyTitle')}
        description={t('users.history.submissionsEmptyBody')}
      />
    )
  return (
    <ul className="grid gap-3">
      {rows.map((s) => (
        <li key={s.id} className="rounded-xl border bg-sand/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium text-ink">
              {tr(s.assignment, lang)}{' '}
              <span className="text-muted-foreground">
                {t('users.history.version', { version: s.version })}
              </span>
            </p>
            <div className="flex items-center gap-3">
              {s.score !== null ? (
                <span className="font-display text-xl tabular-nums">{s.score}</span>
              ) : null}
              <StatusPill tone={SUB_TONE[s.status]}>
                {userLabel('submission', s.status, humanise(s.status))}
              </StatusPill>
            </div>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {t('users.history.submittedOn', { date: qDate(s.submittedAt) })}
          </p>
          {s.feedback ? (
            <p className="mt-3 border-s-2 border-teal/40 ps-3 text-sm text-ink/80">
              {tr(s.feedback, lang)}
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
