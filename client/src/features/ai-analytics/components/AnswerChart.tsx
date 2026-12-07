import type { AnswerChart as Chart } from '@shared/schemas/admin-ai'
import { useTranslation } from 'react-i18next'
import { ColumnChart, HorizontalBarChart } from '@/components/data'
import { GroupedBarChart } from '@/features/admin-dashboard/components/charts/GroupedBarChart'
import { useLocale } from '@/lib/format/useLocale'

/**
 * Renders the chart an answer asked for, with the kit's forms and palette. Labels, series and the
 * chart label arrive in the answer's language; the kit charts mirror themselves in Arabic
 * (`useChartDirection`), with the first category on the right and values on the right axis.
 */
export function AnswerChart({ chart }: { chart: Chart }) {
  const { t } = useTranslation('analytics')
  const locale = useLocale()
  const format = (unit: Chart['unit']) => (v: number) =>
    unit === 'percent'
      ? `${v.toLocaleString(locale, { maximumFractionDigits: 1 })}%`
      : unit === 'points'
        ? t('chart.points', { value: v })
        : v.toLocaleString(locale)
  if (chart.type === 'grouped')
    return (
      <GroupedBarChart
        data={chart.data}
        series={chart.series}
        height={280}
        valueFormatter={(v) => `${Math.round(v)}`}
      />
    )
  if (chart.type === 'bar')
    return (
      <HorizontalBarChart
        data={chart.data}
        label={chart.label}
        height={Math.max(180, chart.data.length * 48)}
        categoryWidth={220}
        valueFormatter={format(chart.unit)}
      />
    )
  return (
    <ColumnChart
      data={chart.data}
      label={chart.label}
      height={260}
      valueFormatter={format(chart.unit)}
    />
  )
}
