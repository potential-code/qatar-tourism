import { PROGRAMME_LABELS } from '@shared/schemas/admin-labels'
import { useTranslation } from 'react-i18next'
import { ColumnChart } from '@/components/data'
import { tr } from '@/i18n/localised'
import type { Overview } from '../../queries/analytics.queries'
import { count } from '../../utils/format'
import { PanelCard } from '../PanelCard'

/** Brief §12: enrolments by A/B/C with count labels, and a separate unique learner count. */
export function DistributionPanel({ data }: { data: Overview }) {
  const { t, i18n } = useTranslation('admin')
  const series = data.distribution.map((d) => ({
    label: tr(PROGRAMME_LABELS[d.programme], i18n.language),
    value: d.enrolments,
  }))
  return (
    <PanelCard
      title={t('distribution.title')}
      description={t('distribution.description')}
      info={{
        label: data.definitions.enrolments.label,
        definition: data.definitions.enrolments.definition,
      }}
      className="col-span-5"
    >
      <ColumnChart data={series} label={t('distribution.chartLabel')} height={230} />
      <div className="mt-4 grid grid-cols-2 gap-3 border-t pt-4">
        <div>
          <p className="text-xs text-muted-foreground">{t('distribution.enrolments')}</p>
          <p className="font-display text-2xl tabular-nums text-ink">
            {count(data.kpis.enrolments)}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{t('distribution.unique')}</p>
          <p className="font-display text-2xl tabular-nums text-teal-deep">
            {count(data.kpis.uniqueLearners)}
          </p>
        </div>
      </div>
      <p className="sr-only">
        {series.map((s) => t('distribution.srItem', { label: s.label, value: s.value })).join(' ')}
      </p>
    </PanelCard>
  )
}
