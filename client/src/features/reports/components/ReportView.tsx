import type { ReportKey } from '@shared/schemas/admin-reports'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { DemoBadge, PageHeader } from '@/components/layout'
import { Reveal } from '@/components/motion'
import { Skeleton } from '@/components/ui/skeleton'
import { FilterBar } from '@/features/admin-dashboard/components/filters/FilterBar'
import { qatarDateTime } from '@/lib/format/qatar-time'
import { useReportSearch } from '../hooks/useReportSearch'
import { type ReportRow, reportPageQuery, useExportReport } from '../queries/reports.queries'
import { REPORT_META } from '../utils/meta'
import { reportText } from '../utils/text'
import { ReportTable } from './ReportTable'
import { ReportToolbar } from './ReportToolbar'
import { RowDetailSheet } from './RowDetailSheet'

/** One report page (brief §13): filters, summary, toolbar, table, detail panel, export. */
export function ReportView({ report }: { report: ReportKey }) {
  const { t, i18n } = useTranslation('reports')
  const lang = i18n.language
  const { search, update, toggleSort } = useReportSearch()
  const meta = REPORT_META[report]
  const title = reportText(meta.title, lang)
  // A programme report always reads its own programme, whatever filter the URL carries.
  const effective = meta.programme ? { ...search, programme: meta.programme } : search
  const query = useQuery(reportPageQuery(report, effective))
  const exporter = useExportReport(report, effective)
  const [selected, setSelected] = useState<ReportRow | null>(null)
  const data = query.data

  return (
    <>
      <PageHeader
        title={title}
        description={reportText(data?.description ?? meta.description, lang)}
        breadcrumbs={[{ label: t('hub.title'), to: '/admin/reports' }, { label: title }]}
        actions={
          <div className="flex items-center gap-3">
            {data ? (
              <span className="text-xs text-muted-foreground">
                {t('view.lastUpdated', { time: qatarDateTime(data.asOf, { year: false }) })}
              </span>
            ) : null}
            <DemoBadge compact />
          </div>
        }
      />
      <FilterBar scope={data?.filterScope ?? meta.scope} lockedProgramme={meta.programme} />

      <Reveal className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-4">
        {(data?.summary ?? [null, null]).map((item, index) => (
          <div key={item?.label ?? index} className="rounded-xl border bg-card px-5 py-4 shadow-xs">
            {item ? (
              <>
                <p className="text-xs text-muted-foreground">{reportText(item.label, lang)}</p>
                <p className="mt-1 font-display text-3xl leading-none text-ink tabular-nums">
                  {reportText(item.value, lang)}
                </p>
              </>
            ) : (
              <Skeleton className="h-12 w-32" />
            )}
          </div>
        ))}
      </Reveal>

      <section className="grid gap-4" aria-label={t('view.tableAria', { title })}>
        <ReportToolbar
          id={report}
          data={data}
          search={search}
          update={update}
          searchHint={meta.searchHint ? reportText(meta.searchHint, lang) : undefined}
          onExport={() => exporter.mutate()}
          exporting={exporter.isPending}
        />
        <ReportTable
          label={t('view.records', { title })}
          data={data}
          isLoading={query.isLoading}
          isError={query.isError}
          onRetry={() => query.refetch()}
          onSort={(key) => toggleSort(key, data?.sort)}
          onPage={(page) => update({ page }, false)}
          onPageSize={(pageSize) => update({ pageSize })}
          onRowClick={setSelected}
          onClearSearch={() => update({ search: undefined, rowStatus: undefined, view: undefined })}
          maxHeight={680}
        />
      </section>
      <RowDetailSheet
        report={report}
        data={data}
        row={selected}
        onOpenChange={(open) => !open && setSelected(null)}
      />
    </>
  )
}
