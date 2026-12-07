import type { AttendanceValue } from '@shared/constants'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Ban, Info, Users } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { StatCard } from '@/components/data/StatCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { QueryErrorPanel } from '@/features/sessions/components/QueryErrorPanel'
import { tr } from '@/i18n/localised'
import { ApiError } from '@/lib/api-error'
import { qatarRange } from '@/lib/format/qatar-time'
import { rosterQuery, useMarkAttendance } from '../../queries/trainer.queries'
import type { RosterRow } from '../../types'
import { useSessionLabels } from '../../utils/labels'
import { SessionStatusBadge } from '../shared/SessionStatusBadge'
import { WorkspaceSkeleton } from '../shared/WorkspaceSkeleton'
import { CorrectionDialog } from './CorrectionDialog'
import { ExportActions } from './ExportActions'
import { RosterTable } from './RosterTable'
import { ScoreDialog } from './ScoreDialog'
import { WaitlistRoster } from './WaitlistRoster'

/** Attendance and scores for one session (brief §10–11). */
export function RosterPage({ sessionId }: { sessionId: string }) {
  const { t, i18n } = useTranslation('trainer')
  const lang = i18n.language
  const labels = useSessionLabels()
  const roster = useQuery(rosterQuery(sessionId))
  const mark = useMarkAttendance()
  const [scoring, setScoring] = useState<RosterRow | null>(null)
  const [correction, setCorrection] = useState<{ row: RosterRow; value: AttendanceValue } | null>(
    null,
  )

  if (roster.isPending) return <WorkspaceSkeleton rows={6} />
  if (roster.isError) {
    const forbidden = roster.error instanceof ApiError && roster.error.status === 403
    return (
      <QueryErrorPanel
        error={roster.error}
        onRetry={() => roster.refetch()}
        title={forbidden ? t('attendance.forbidden') : t('attendance.loadFailed')}
      />
    )
  }
  const { session, items, recordingOpen, beforeSessionTime, passMark } = roster.data
  const confirmed = items.filter((r) => r.rsvpStatus === 'confirmed')
  // Offered and waitlisted learners are listed apart: they are not booked, so never marked attending.
  const queue = items.filter((r) => r.rsvpStatus === 'offered' || r.rsvpStatus === 'waitlisted')
  const marked = confirmed.filter((r) => r.attendance !== 'pending').length
  const finals = confirmed.filter((r) => r.score?.status === 'final')
  const passed = finals.filter((r) => r.score?.passed).length

  // English keeps the raw code ("marked absent"); Arabic shows the attendance label.
  const valueText = (value: AttendanceValue) => (lang === 'ar' ? labels.attendance(value) : value)

  async function apply(row: RosterRow, value: AttendanceValue, correctionReason?: string) {
    try {
      const result = await mark.mutateAsync({ rsvpId: row.rsvpId, status: value, correctionReason })
      toast.success(
        t(result.scoreRemoved ? 'attendance.markedRemoved' : 'attendance.marked', {
          code: row.learnerCode,
          value: valueText(value),
        }),
      )
      setCorrection(null)
    } catch (err) {
      toast.error(err instanceof ApiError ? tr(err.message, lang) : t('attendance.saveFailed'))
    }
  }

  function onAttendance(row: RosterRow, value: AttendanceValue) {
    if (row.score?.status === 'final') setCorrection({ row, value })
    else void apply(row, value)
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: t('attendance.title'), to: '/trainer/attendance' },
          { label: session.code },
        ]}
        title={tr(session.title, lang)}
        description={t('attendance.headerDescription', {
          range: qatarRange(session.startsAt, session.endsAt),
          passMark,
        })}
        actions={
          <Button asChild variant="outline">
            <Link to="/trainer/sessions/$sessionId" params={{ sessionId }}>
              {t('attendance.sessionDetails')}
            </Link>
          </Button>
        }
      />
      <div className="flex flex-wrap items-center gap-3">
        <SessionStatusBadge status={session.status} />
        <span className="text-sm text-muted-foreground">
          {t('attendance.programme', { code: session.code, programme: session.programmeCode })}
        </span>
      </div>
      {session.status === 'cancelled' ? (
        <p className="flex gap-2 rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <Ban aria-hidden className="mt-0.5 size-4 shrink-0" />
          {t('attendance.cancelledNote')}
        </p>
      ) : beforeSessionTime && recordingOpen ? (
        <p className="flex gap-2 rounded-xl border border-teal/15 bg-teal-mist/60 px-4 py-3 text-sm text-teal-deep">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
          {t('attendance.earlyNote')}
        </p>
      ) : null}
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <StatCard label={t('attendance.statConfirmed')} value={confirmed.length} icon={Users} />
        <StatCard
          label={t('attendance.statRecorded')}
          value={marked}
          suffix={t('attendance.statOf', { count: confirmed.length })}
          tone="maroon"
        />
        <StatCard label={t('attendance.statFinals')} value={finals.length} tone="neutral" />
        <StatCard
          label={t('attendance.statPassed')}
          value={passed}
          description={t('attendance.statAtOrAbove', { passMark })}
        />
      </div>
      <ExportActions sessionId={sessionId} />
      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card/60">
          <EmptyState
            icon={Users}
            title={t('attendance.noLearnersTitle')}
            description={t('attendance.noLearnersBody')}
          />
        </div>
      ) : (
        <>
          <h2 className="font-display text-xl font-normal text-ink">
            {t('attendance.confirmedRoster', { count: confirmed.length })}
          </h2>
          <RosterTable
            rows={confirmed}
            canRecord={recordingOpen}
            onAttendance={onAttendance}
            onScore={setScoring}
          />
          <WaitlistRoster rows={queue} />
        </>
      )}
      <ScoreDialog row={scoring} onOpenChange={(o) => !o && setScoring(null)} />
      <CorrectionDialog
        key={correction?.row.rsvpId ?? 'none'}
        open={Boolean(correction)}
        pending={mark.isPending}
        description={
          correction
            ? t(
                correction.value === 'absent' || correction.value === 'excused'
                  ? 'attendance.correctionDescriptionRemoves'
                  : 'attendance.correctionDescription',
                { code: correction.row.learnerCode, value: valueText(correction.value) },
              )
            : ''
        }
        onCancel={() => setCorrection(null)}
        onConfirm={(reason) => correction && apply(correction.row, correction.value, reason)}
      />
    </>
  )
}
