import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { LIFECYCLE_TONE } from '@/features/learner-record/utils/status'
import { tr } from '@/i18n/localised'
import { Panel } from '../../hub/components/Panel'
import { ErrorPanel, TableSkeleton } from '../../hub/components/QueryStates'
import { StatusPill, type Tone } from '../../hub/components/StatusPill'
import { qDate } from '../../hub/utils/format'
import { renewalsQuery } from '../queries/certificates-admin.queries'

const STATE_TONE: Record<'not_started' | 'in_progress' | 'completed', Tone> = {
  not_started: 'muted',
  in_progress: 'info',
  completed: 'good',
}

/** The renewal queue: credentials that are expiring soon or expired, plus completed renewals. */
export function RenewalTab() {
  const { t, i18n } = useTranslation('integrations')
  const query = useQuery(renewalsQuery())
  if (query.isError) return <ErrorPanel error={query.error} onRetry={() => void query.refetch()} />
  const rows = query.data?.items ?? []
  return (
    <Panel
      title={t('certs.renewal.title')}
      description={t('certs.renewal.description')}
      bodyClassName="p-0"
    >
      {query.isPending ? (
        <TableSkeleton cols={6} rows={5} />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('certs.columns.credential')}</TableHead>
              <TableHead>{t('certs.columns.learner')}</TableHead>
              <TableHead>{t('certs.columns.expires')}</TableHead>
              <TableHead>{t('certs.columns.validity')}</TableHead>
              <TableHead>{t('certs.columns.renewal')}</TableHead>
              <TableHead>{t('certs.columns.checklist')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  {t('certs.renewal.empty')}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium whitespace-nowrap">{c.code}</TableCell>
                  <TableCell>
                    {tr(c.learnerName, i18n.language)}
                    <span className="block text-xs text-muted-foreground">
                      {c.learnerDisplayId}
                    </span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{qDate(c.expiresAt)}</TableCell>
                  <TableCell>
                    <StatusPill tone={LIFECYCLE_TONE[c.lifecycle]}>
                      {t(`certs.lifecycle.${c.lifecycle}`)}
                    </StatusPill>
                  </TableCell>
                  <TableCell>
                    <StatusPill tone={STATE_TONE[c.renewalState]}>
                      {t(`certs.renewal.state.${c.renewalState}`)}
                    </StatusPill>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {c.renewalState === 'completed'
                      ? t('certs.issued.replacedBy', {
                          code: c.supersededByCode ?? t('certs.renewal.newCredential'),
                        })
                      : c.renewal?.retrainingRequired
                        ? t('certs.renewal.retraining')
                        : c.renewalState === 'in_progress'
                          ? t('certs.renewal.inProgress')
                          : c.lifecycle === 'expired'
                            ? t('certs.renewal.expired')
                            : t('certs.renewal.canStart')}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}
    </Panel>
  )
}
