import { useQuery } from '@tanstack/react-query'
import { Check, Inbox, X } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { tr } from '@/i18n/localised'
import { ApiError } from '@/lib/api-error'
import { qatarDateTime } from '@/lib/format/qatar-time'
import { Panel } from '../../hub/components/Panel'
import { ErrorPanel, TableSkeleton } from '../../hub/components/QueryStates'
import { StatusPill } from '../../hub/components/StatusPill'
import {
  type ChangeRequest,
  changeRequestsQuery,
  useDecideChangeRequest,
} from '../queries/sessions.queries'
import { DecisionDialog } from './DecisionDialog'

/**
 * Late change requests (brief §6): inside 24 hours a learner cannot change a booking
 * themselves, so the request comes here. Approving releases the seat; declining keeps it.
 * Both are audited and the learner is notified.
 */
export function ChangeRequestsPanel() {
  const { t, i18n } = useTranslation('mgmt')
  const lang = i18n.language
  const query = useQuery(changeRequestsQuery())
  const decide = useDecideChangeRequest()
  const [pending, setPending] = useState<{
    request: ChangeRequest
    decision: 'approved' | 'declined'
  } | null>(null)
  const items = query.data?.items ?? []
  const open = items.filter((i) => !i.decision).length

  return (
    <Panel
      bodyClassName="p-0"
      title={t('sessions.requests.title')}
      description={t('sessions.requests.description')}
      action={
        open ? (
          <StatusPill tone="warn">{t('sessions.requests.awaiting', { count: open })}</StatusPill>
        ) : undefined
      }
    >
      {query.isPending ? (
        <TableSkeleton rows={2} cols={3} />
      ) : query.isError ? (
        <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={t('sessions.requests.emptyTitle')}
          description={t('sessions.requests.emptyBody')}
        />
      ) : (
        <ul className="divide-y" aria-label={t('sessions.requests.title')}>
          {items.map((r) => (
            <li
              key={r.rsvpId}
              className="flex flex-col gap-3 px-6 py-4 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="grid gap-1">
                <p className="font-medium text-ink">
                  {t('sessions.requests.line', {
                    code: r.learner.code,
                    name: tr(r.learner.name, lang),
                    kind: t(`sessions.requests.kind.${r.kind}`),
                  })}
                </p>
                <p className="text-muted-foreground text-sm">
                  {r.session.code} {tr(r.session.title, lang)}
                  {lang === 'ar' ? '، ' : ', '}
                  {qatarDateTime(r.session.startsAt)}
                </p>
                {r.reason ? (
                  <p className="text-sm text-ink/80">
                    {t('sessions.requests.reason', { reason: tr(r.reason, lang) })}
                  </p>
                ) : null}
                <p className="text-muted-foreground text-xs">
                  {t('sessions.requests.requested', { date: qatarDateTime(r.requestedAt) })}
                </p>
              </div>
              {r.decision ? (
                <StatusPill tone={r.decision.outcome === 'approved' ? 'good' : 'neutral'}>
                  {t(
                    r.decision.outcome === 'approved'
                      ? 'sessions.requests.approvedAt'
                      : 'sessions.requests.declinedAt',
                    { date: qatarDateTime(r.decision.at, { year: false, label: false }) },
                  )}
                </StatusPill>
              ) : (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => setPending({ request: r, decision: 'approved' })}
                    aria-label={t('sessions.requests.approveAria', { code: r.learner.code })}
                  >
                    <Check aria-hidden /> {t('sessions.requests.approve')}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setPending({ request: r, decision: 'declined' })}
                    aria-label={t('sessions.requests.declineAria', { code: r.learner.code })}
                  >
                    <X aria-hidden /> {t('sessions.requests.decline')}
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <DecisionDialog
        request={pending?.request ?? null}
        decision={pending?.decision ?? 'approved'}
        pending={decide.isPending}
        onOpenChange={(next) => (next ? null : setPending(null))}
        onConfirm={(note) => {
          if (!pending) return
          decide.mutate(
            { rsvpId: pending.request.rsvpId, decision: pending.decision, note },
            {
              onSuccess: () => {
                toast.success(
                  pending.decision === 'approved'
                    ? t('sessions.requests.approvedToast')
                    : t('sessions.requests.declinedToast'),
                )
                setPending(null)
              },
              onError: (error) =>
                toast.error(
                  error instanceof ApiError ? error.message : t('sessions.requests.failed'),
                ),
            },
          )
        }}
      />
    </Panel>
  )
}
