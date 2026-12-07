import { useQuery } from '@tanstack/react-query'
import { ScrollText } from 'lucide-react'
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
import { Panel } from '../../hub/components/Panel'
import { ErrorPanel, TableSkeleton } from '../../hub/components/QueryStates'
import { StatusPill } from '../../hub/components/StatusPill'
import { TableFrame } from '../../hub/components/TableFrame'
import { qDateTime } from '../../hub/utils/format'
import { accessAuditQuery } from '../queries/integrations.queries'

/** Readable audit trail: timestamp, demo user, action, result and reason (SPEC §2). */
export function AccessAuditTable() {
  const { t, i18n } = useTranslation('integrations')
  const lang = i18n.language
  const query = useQuery(accessAuditQuery())
  return (
    <Panel
      title={t('integ.audit.title')}
      description={t('integ.audit.description')}
      bodyClassName="p-0"
    >
      {query.isPending ? (
        <TableSkeleton rows={4} cols={5} />
      ) : query.isError ? (
        <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
      ) : query.data.length === 0 ? (
        <EmptyState
          size="sm"
          icon={ScrollText}
          title={t('integ.audit.emptyTitle')}
          description={t('integ.audit.emptyDescription')}
        />
      ) : (
        <TableFrame label={t('integ.audit.tableLabel')}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('integ.audit.timestamp')}</TableHead>
                <TableHead>{t('integ.audit.demoUser')}</TableHead>
                <TableHead>{t('integ.audit.action')}</TableHead>
                <TableHead>{t('integ.audit.result')}</TableHead>
                <TableHead>{t('integ.audit.reason')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="whitespace-nowrap">{qDateTime(row.at)}</TableCell>
                  <TableCell>
                    {row.demoUser === 'System' ? t('integ.common.system') : tr(row.demoUser, lang)}
                  </TableCell>
                  <TableCell>{tr(row.action, lang)}</TableCell>
                  <TableCell>
                    <StatusPill tone={row.result === 'Allowed' ? 'good' : 'bad'}>
                      {t(`integ.audit.results.${row.result}`)}
                    </StatusPill>
                  </TableCell>
                  <TableCell className="max-w-md whitespace-normal text-muted-foreground">
                    {tr(row.reason, lang)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableFrame>
      )}
    </Panel>
  )
}
