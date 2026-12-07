import { useTranslation } from 'react-i18next'
import { Meter, ProgressRing } from '@/components/data'
import { tr } from '@/i18n/localised'
import type { Overview } from '../../queries/analytics.queries'
import { count } from '../../utils/format'
import { PanelCard } from '../PanelCard'

/** Operational panel: attendance rate overall and by delivery format. */
export function AttendancePanel({ data, onOpen }: { data: Overview; onOpen: () => void }) {
  const { t, i18n } = useTranslation('admin')
  const { rate, present, due, byFormat } = data.attendance
  return (
    <PanelCard
      title={t('attendance.title')}
      description={t('attendance.description')}
      info={{
        label: data.definitions.attendanceRate.label,
        definition: data.definitions.attendanceRate.definition,
      }}
      className="col-span-5"
    >
      <div className="flex items-center gap-6">
        <ProgressRing value={rate} size={132} strokeWidth={11} label={t('attendance.ring')} />
        <div>
          <p className="font-display text-3xl tabular-nums text-ink">
            {count(present)}
            <span className="text-lg text-muted-foreground">
              {t('attendance.of', { due: count(due) })}
            </span>
          </p>
          <p className="text-sm text-muted-foreground">{t('attendance.caption')}</p>
        </div>
      </div>
      <div className="mt-6 grid gap-4">
        {byFormat.map((f) => (
          <Meter
            key={f.format}
            label={tr(f.label, i18n.language)}
            value={f.present}
            max={f.due || 1}
            tone="neutral"
            toneLabel={f.due ? undefined : t('attendance.noneDue')}
            caption={t('attendance.formatCaption', {
              present: count(f.present),
              due: count(f.due),
              absent: f.absent,
              excused: f.excused,
            })}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={onOpen}
        className="mt-auto self-start pt-5 text-sm font-medium text-teal underline-offset-4 hover:underline"
      >
        {t('attendance.open')}
      </button>
    </PanelCard>
  )
}
