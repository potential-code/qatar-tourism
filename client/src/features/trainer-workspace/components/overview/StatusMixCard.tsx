import { useTranslation } from 'react-i18next'
import { ChartCard } from '@/components/data/charts/ChartCard'
import { DonutChart } from '@/components/data/charts/DonutChart'
import type { OverviewData } from '../../types'
import { useSessionLabels } from '../../utils/labels'

/** Session states across the trainer's sessions (brief §10 states), with a text summary. */
export function StatusMixCard({ data }: { data: OverviewData }) {
  const { t } = useTranslation('trainer')
  const labels = useSessionLabels()
  const slices = data.statusMix
    .filter((row) => row.total > 0)
    .map((row) => ({
      key: row.status,
      label: labels.status(row.status as Parameters<typeof labels.status>[0]),
      value: row.total,
    }))
  const total = slices.reduce((sum, s) => sum + s.value, 0)
  return (
    <ChartCard
      title={t('overview.statusMix.title')}
      description={slices.map((s) => `${s.label} ${s.value}`).join(', ')}
      isEmpty={total === 0}
      emptyTitle={t('overview.statusMix.empty')}
      height={220}
    >
      <DonutChart
        data={slices}
        height={220}
        centerValue={total}
        centerLabel={t('overview.statusMix.center')}
      />
    </ChartCard>
  )
}
