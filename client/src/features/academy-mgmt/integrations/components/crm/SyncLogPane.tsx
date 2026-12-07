import { useQuery } from '@tanstack/react-query'
import { Eye, GitMerge, Link2, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { tr } from '@/i18n/localised'
import type { CrmEventView } from '@/services/crm/views'
import { retryCrmEvent } from '@/services/crm.service'
import { OptionSelect } from '../../../hub/components/OptionSelect'
import { Panel } from '../../../hub/components/Panel'
import { ErrorPanel, TableSkeleton } from '../../../hub/components/QueryStates'
import { TableFrame } from '../../../hub/components/TableFrame'
import { qDateTime } from '../../../hub/utils/format'
import { crmEventsQuery, useIntegrationMutation } from '../../queries/integrations.queries'
import { EventDetailDialog } from './EventDetailDialog'
import { IdentityReview } from './IdentityReview'
import { ReconcileDialog } from './ReconcileDialog'
import { ResolveMappingDialog } from './ResolveMappingDialog'
import { DirectionLabel, EventStatusPill, EventTypeLabel } from './status'

const FILTERS = ['processed', 'queued', 'failed', 'conflict'] as const

/** Sync Log: every event, with View details, Retry, Resolve mapping and Reconcile. */
export function SyncLogPane() {
  const { t, i18n } = useTranslation('integrations')
  const lang = i18n.language
  const query = useQuery(crmEventsQuery())
  const [status, setStatus] = useState<string | null>(null)
  const [detail, setDetail] = useState<CrmEventView | null>(null)
  const [resolve, setResolve] = useState<CrmEventView | null>(null)
  const [reconcile, setReconcile] = useState<CrmEventView | null>(null)
  const retry = useIntegrationMutation(retryCrmEvent, (r) => `${r.eventId}: ${tr(r.message, lang)}`)
  const rows = (query.data ?? []).filter((e) => !status || e.status === status)

  return (
    <div className="grid gap-6">
      <Panel
        title={t('crm.log.title')}
        description={t('crm.log.description')}
        action={
          <OptionSelect
            ariaLabel={t('crm.log.filter')}
            value={status}
            onChange={setStatus}
            allowNone
            noneLabel={t('crm.log.allStatuses')}
            options={FILTERS.map((value) => ({ value, label: t(`crm.status.${value}`) }))}
            className="h-9 w-44 rounded-lg bg-white"
          />
        }
        bodyClassName="p-0"
      >
        {query.isPending ? (
          <TableSkeleton rows={5} cols={7} />
        ) : query.isError ? (
          <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
        ) : (
          <TableFrame label={t('crm.log.title')}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('crm.log.timestamp')}</TableHead>
                  <TableHead>{t('crm.log.direction')}</TableHead>
                  <TableHead>{t('crm.log.entity')}</TableHead>
                  <TableHead>{t('crm.log.eventId')}</TableHead>
                  <TableHead>{t('crm.log.status')}</TableHead>
                  <TableHead>{t('crm.log.attempts')}</TableHead>
                  <TableHead>{t('crm.log.error')}</TableHead>
                  <TableHead>
                    <span className="sr-only">{t('crm.log.actions')}</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((e) => (
                  <TableRow key={e.eventId}>
                    <TableCell className="whitespace-nowrap">{qDateTime(e.occurredAt)}</TableCell>
                    <TableCell>
                      <DirectionLabel source={e.source} destination={e.destination} />
                    </TableCell>
                    <TableCell>
                      <EventTypeLabel type={e.type} />
                      <span className="block text-xs text-muted-foreground">
                        {e.learnerDisplayId ?? e.externalLearnerId}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{e.eventId}</TableCell>
                    <TableCell>
                      <EventStatusPill status={e.status} />
                    </TableCell>
                    <TableCell>{e.attempts}</TableCell>
                    <TableCell className="max-w-sm whitespace-normal text-muted-foreground">
                      {e.error ? tr(e.error, lang) : ''}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => setDetail(e)}
                          aria-label={t('crm.log.viewDetailsOf', { id: e.eventId })}
                        >
                          <Eye /> {t('crm.log.viewDetails')}
                        </Button>
                        {e.unmappedCode ? (
                          <Button
                            size="xs"
                            onClick={() => setResolve(e)}
                            aria-label={t('crm.log.resolveFor', { id: e.eventId })}
                          >
                            <Link2 /> {t('crm.log.resolve')}
                          </Button>
                        ) : null}
                        {e.status === 'conflict' && !e.identityReview ? (
                          <Button
                            size="xs"
                            onClick={() => setReconcile(e)}
                            aria-label={t('crm.log.reconcileEvent', { id: e.eventId })}
                          >
                            <GitMerge /> {t('crm.log.reconcile')}
                          </Button>
                        ) : null}
                        {e.canRetry &&
                        !e.unmappedCode &&
                        !e.identityReview &&
                        e.status !== 'conflict' ? (
                          <Button
                            size="xs"
                            variant="outline"
                            disabled={retry.isPending}
                            onClick={() => retry.mutate(e.eventId)}
                            aria-label={t('crm.log.retryEvent', { id: e.eventId })}
                          >
                            <RotateCcw /> {t('crm.log.retry')}
                          </Button>
                        ) : null}
                        {e.unmappedCode ? (
                          <Button
                            size="xs"
                            variant="ghost"
                            disabled={retry.isPending}
                            onClick={() => retry.mutate(e.eventId)}
                            aria-label={t('crm.log.retryEvent', { id: e.eventId })}
                          >
                            <RotateCcw /> {t('crm.log.retry')}
                          </Button>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                      {t('crm.log.empty')}
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
          </TableFrame>
        )}
      </Panel>
      <IdentityReview />
      <EventDetailDialog event={detail} onClose={() => setDetail(null)} />
      <ResolveMappingDialog
        eventId={resolve?.eventId ?? null}
        crmCode={resolve?.unmappedCode ?? ''}
        onClose={() => setResolve(null)}
      />
      <ReconcileDialog event={reconcile} onClose={() => setReconcile(null)} />
    </div>
  )
}
