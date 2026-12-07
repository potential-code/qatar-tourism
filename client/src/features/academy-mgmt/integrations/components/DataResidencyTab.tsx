import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { tr } from '@/i18n/localised'
import { RESIDENCY_STATUSES, type ResidencyRow } from '@/services/integrations/settings'
import { saveDataResidency } from '@/services/integrations.service'
import { OptionSelect } from '../../hub/components/OptionSelect'
import { Panel } from '../../hub/components/Panel'
import { CardsSkeleton, ErrorPanel } from '../../hub/components/QueryStates'
import { StatusPill } from '../../hub/components/StatusPill'
import { TableFrame } from '../../hub/components/TableFrame'
import { snapshotQuery, useIntegrationMutation } from '../queries/integrations.queries'
import { issueMap, useStateLabel } from './shared'

/** Data Residency: one row per data class. Every row starts as "To be confirmed". */
export function DataResidencyTab() {
  const { t, i18n } = useTranslation('integrations')
  const stateLabel = useStateLabel()
  const query = useQuery(snapshotQuery())
  const [rows, setRows] = useState<ResidencyRow[] | null>(null)
  useEffect(() => {
    if (query.data && !rows) setRows(query.data.residency.rows)
  }, [query.data, rows])
  const save = useIntegrationMutation(saveDataResidency, t('integ.residency.saved'))

  if (query.isPending || !rows) return <CardsSkeleton count={1} className="grid gap-5" />
  if (query.isError) return <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
  const errors = issueMap(save.error, i18n.language)
  // A seed value such as "To be confirmed" shows in the language; typing replaces it as before.
  const shown = (value: string) => tr(value, i18n.language)
  const update = (index: number, patch: Partial<ResidencyRow>) =>
    setRows(rows.map((r, i) => (i === index ? { ...r, ...patch } : r)))

  return (
    <Panel
      title={t('integ.residency.title')}
      description={t('integ.residency.description')}
      bodyClassName="p-0"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          save.mutate(rows)
        }}
      >
        <TableFrame label={t('integ.residency.title')}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('integ.residency.data')}</TableHead>
                <TableHead>{t('integ.residency.region')}</TableHead>
                <TableHead>{t('integ.residency.provider')}</TableHead>
                <TableHead>{t('integ.residency.status')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row, i) => {
                const item = tr(row.item, i18n.language)
                return (
                  <TableRow key={row.item}>
                    <TableCell className="font-medium text-ink">{item}</TableCell>
                    <TableCell>
                      <Input
                        aria-label={t('integ.residency.regionLabel', { item })}
                        value={shown(row.proposedRegion)}
                        onChange={(e) => update(i, { proposedRegion: e.target.value })}
                        className="min-w-44"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        aria-label={t('integ.residency.providerLabel', { item })}
                        value={shown(row.provider)}
                        onChange={(e) => update(i, { provider: e.target.value })}
                        className="min-w-44"
                      />
                    </TableCell>
                    <TableCell>
                      <div className="grid gap-1.5">
                        <OptionSelect
                          ariaLabel={t('integ.residency.statusLabel', { item })}
                          value={row.status}
                          onChange={(v) => v && update(i, { status: v })}
                          options={RESIDENCY_STATUSES.map((s) => ({
                            value: s,
                            label: stateLabel(s),
                          }))}
                          className="h-10 min-w-48 rounded-lg bg-white"
                        />
                        {row.status === 'To be confirmed' ? (
                          <StatusPill tone="muted">{stateLabel('To be confirmed')}</StatusPill>
                        ) : null}
                        {(errors[`rows.${i}.status`] ?? errors[`rows.${i}`]) ? (
                          <p role="alert" className="text-xs font-medium text-destructive">
                            {errors[`rows.${i}.status`] ?? errors[`rows.${i}`]}
                          </p>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableFrame>
        <div className="flex flex-wrap items-center gap-3 border-t p-6">
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? t('integ.common.saving') : t('integ.common.save')}
          </Button>
          <p className="text-xs text-muted-foreground">{t('integ.residency.handover')}</p>
        </div>
      </form>
    </Panel>
  )
}
