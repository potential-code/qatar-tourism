import type { AttendanceValue } from '@shared/constants'
import { CheckCircle2, PenLine, XCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { tr } from '@/i18n/localised'
import type { RosterRow } from '../../types'
import { useSessionLabels } from '../../utils/labels'
import { AttendanceSelect } from './AttendanceSelect'

/** Roster (brief §10): learner ID, permitted display name, RSVP status, attendance and score. */
export function RosterTable({
  rows,
  canRecord,
  onAttendance,
  onScore,
}: {
  rows: RosterRow[]
  canRecord: boolean
  onAttendance: (row: RosterRow, value: AttendanceValue) => void
  onScore: (row: RosterRow) => void
}) {
  const { t, i18n } = useTranslation('trainer')
  const labels = useSessionLabels()
  return (
    <section
      aria-labelledby="roster-caption"
      className="relative overflow-x-auto rounded-xl border bg-card shadow-xs"
      tabIndex={-1}
    >
      <table className="w-full min-w-[760px] text-sm">
        <caption id="roster-caption" className="sr-only">
          {t('attendance.rosterCaption')}
        </caption>
        <thead className="bg-sand text-start text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-3 text-start font-medium">
              {t('attendance.learnerId')}
            </th>
            <th scope="col" className="px-4 py-3 text-start font-medium">
              {t('attendance.displayName')}
            </th>
            <th scope="col" className="px-4 py-3 text-start font-medium">
              {t('attendance.rsvp')}
            </th>
            <th scope="col" className="px-4 py-3 text-start font-medium">
              {t('attendance.attendanceCol')}
            </th>
            <th scope="col" className="px-4 py-3 text-start font-medium">
              {t('attendance.score')}
            </th>
            <th scope="col" className="px-4 py-3 text-end font-medium">
              <span className="sr-only">{t('attendance.actions')}</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((row) => {
            const confirmed = row.rsvpStatus === 'confirmed'
            const present = row.attendance === 'attended' || row.attendance === 'late'
            return (
              <tr key={row.rsvpId} className={confirmed ? '' : 'text-muted-foreground'}>
                <td className="px-4 py-3 font-medium tabular-nums">{row.learnerCode}</td>
                <td className="px-4 py-3">{tr(row.displayName, i18n.language)}</td>
                <td className="px-4 py-3">
                  {labels.rsvp(row.rsvpStatus)}
                  {row.waitlistPosition ? ` (${row.waitlistPosition})` : ''}
                </td>
                <td className="px-4 py-3">
                  {confirmed ? (
                    <AttendanceSelect
                      value={row.attendance}
                      onChange={(v) => onAttendance(row, v)}
                      disabled={!canRecord}
                      label={t('attendance.attendanceFor', { code: row.learnerCode })}
                    />
                  ) : (
                    <span>{t('attendance.notApplicable')}</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {row.score ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="font-display text-lg tabular-nums">{row.score.total}</span>
                      {row.score.passed ? (
                        <CheckCircle2
                          aria-label={t('attendance.pass')}
                          className="size-4 text-success"
                        />
                      ) : (
                        <XCircle
                          aria-label={t('attendance.belowPass')}
                          className="size-4 text-destructive"
                        />
                      )}
                      <Badge
                        variant="outline"
                        className={
                          row.score.status === 'final'
                            ? 'border-teal/30 text-teal-deep'
                            : 'border-warning/30 text-warning'
                        }
                      >
                        {row.score.status === 'final'
                          ? t('attendance.final')
                          : t('attendance.draft')}
                      </Badge>
                    </span>
                  ) : confirmed && !present && row.attendance !== 'pending' ? (
                    <span className="text-xs">{t('attendance.absenceNoScore')}</span>
                  ) : (
                    <span className="text-muted-foreground">{t('attendance.notScored')}</span>
                  )}
                </td>
                <td className="px-4 py-3 text-end">
                  {confirmed ? (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!canRecord || !present}
                      onClick={() => onScore(row)}
                    >
                      <PenLine aria-hidden />{' '}
                      {row.score ? t('attendance.editScore') : t('attendance.scoreAction')}
                    </Button>
                  ) : null}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
