import type { ApprovalStatus, ApprovalType } from '@shared/constants'
import { useQuery } from '@tanstack/react-query'
import { ClipboardCheck, FileText } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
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
import { ApiError } from '@/lib/api-error'
import { ManagePage } from '../../hub/components/ManagePage'
import { OptionSelect } from '../../hub/components/OptionSelect'
import { ErrorPanel, TableSkeleton } from '../../hub/components/QueryStates'
import { ReasonDialog } from '../../hub/components/ReasonDialog'
import { StatusPill, type Tone } from '../../hub/components/StatusPill'
import { TableFrame } from '../../hub/components/TableFrame'
import { qDateTime } from '../../hub/utils/format'
import { type ApprovalRow, approvalsQuery, useDecideApproval } from '../queries/approvals.queries'
import { ApproveDialog } from './ApproveDialog'

export type ApprovalsSearch = { status?: ApprovalStatus; type?: ApprovalType }

const STATUS_TONE: Record<ApprovalStatus, Tone> = {
  pending: 'warn',
  approved: 'good',
  rejected: 'bad',
  info_requested: 'info',
}

const TYPES: readonly ApprovalType[] = ['enrolment', 'external_certificate']

type Action = { kind: 'approve' | 'reject' | 'request_info'; request: ApprovalRow }

/**
 * Enrolments and Approvals (SPEC §5). Two distinct request types. Approve, Reject (reason
 * required) or Request information; every decision is audited with reviewer, time and reason and
 * the learner sees the result straight away. The dashboard's Pending approvals count opens this
 * page filtered to `status=pending`.
 */
export function ApprovalsPage({
  search,
  onSearch,
}: {
  search: ApprovalsSearch
  onSearch: (next: ApprovalsSearch) => void
}) {
  const { t, i18n } = useTranslation('mgmt')
  const lang = i18n.language
  const statusLabel = (status: ApprovalStatus) => t(`approvals.status.${status}`)
  const typeLabel = (type: ApprovalType) => t(`approvals.type.${type}`)
  const targetOf = (r: ApprovalRow) =>
    r.type === 'enrolment' && r.programmeCode
      ? r.sessionCode
        ? t('approvals.target.enrolmentForSession', {
            code: r.programmeCode,
            session: r.sessionCode,
          })
        : t('approvals.target.enrolment', { code: r.programmeCode })
      : r.type === 'external_certificate'
        ? r.certificateTitle
          ? tr(r.certificateTitle, lang)
          : t('approvals.target.externalCertificate')
        : r.target
  const query = useQuery(approvalsQuery(search))
  const decide = useDecideApproval()
  const [action, setAction] = useState<Action | null>(null)
  const rows = query.data?.items ?? []

  async function submit(
    kind: Action['kind'],
    request: ApprovalRow,
    input: { reason?: string; recognisedAmount?: number },
  ) {
    try {
      const result = await decide.mutateAsync({ requestId: request.id, decision: kind, ...input })
      const booking =
        result.booking === 'waitlisted'
          ? t('approvals.toast.bookingWaitlisted')
          : result.booking === 'confirmed'
            ? t('approvals.toast.bookingConfirmed')
            : result.booking === 'not_booked'
              ? t('approvals.toast.bookingNotBooked', {
                  note: result.note ? tr(result.note, lang) : t('approvals.toast.notOpenYet'),
                })
              : ''
      toast.success(
        kind === 'approve'
          ? [t('approvals.toast.approved', { code: request.code }), booking]
              .filter(Boolean)
              .join(' ')
          : kind === 'reject'
            ? t('approvals.toast.rejected', { code: request.code })
            : t('approvals.toast.infoRequested', { code: request.code }),
        { description: t('approvals.toast.description') },
      )
      setAction(null)
    } catch (error) {
      toast.error(error instanceof ApiError ? tr(error.message, lang) : t('approvals.toast.failed'))
    }
  }

  return (
    <ManagePage title={t('approvals.title')} description={t('approvals.description')}>
      <section className="overflow-hidden rounded-xl border bg-card shadow-xs">
        <div className="flex flex-wrap items-center gap-3 border-b border-border/70 px-6 py-4">
          <OptionSelect
            ariaLabel={t('approvals.filters.status')}
            className="h-10 w-52 rounded-lg bg-white"
            value={search.status}
            onChange={(v) => onSearch({ ...search, status: (v ?? undefined) as ApprovalStatus })}
            options={(Object.keys(STATUS_TONE) as ApprovalStatus[]).map((value) => ({
              value,
              label: statusLabel(value),
            }))}
            allowNone
            noneLabel={t('approvals.filters.allStatuses')}
          />
          <OptionSelect
            ariaLabel={t('approvals.filters.type')}
            className="h-10 w-52 rounded-lg bg-white"
            value={search.type}
            onChange={(v) => onSearch({ ...search, type: (v ?? undefined) as ApprovalType })}
            options={TYPES.map((value) => ({ value, label: typeLabel(value) }))}
            allowNone
            noneLabel={t('approvals.filters.allTypes')}
          />
          {search.status || search.type ? (
            <Button variant="ghost" onClick={() => onSearch({})}>
              {t('actions.resetFilters', { ns: 'common' })}
            </Button>
          ) : null}
          <p className="ms-auto text-sm text-muted-foreground tabular-nums" aria-live="polite">
            {t('approvals.count', { count: rows.length })}
          </p>
        </div>
        {query.isPending ? (
          <TableSkeleton cols={8} />
        ) : query.isError ? (
          <div className="p-6">
            <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={ClipboardCheck}
            title={t('approvals.empty.title')}
            description={t('approvals.empty.description')}
          />
        ) : (
          <TableFrame label={t('approvals.table.label')}>
            <Table>
              <TableHeader>
                <TableRow className="bg-sand/60 hover:bg-sand/60">
                  <TableHead className="ps-6">{t('approvals.table.requestId')}</TableHead>
                  <TableHead>{t('approvals.table.learner')}</TableHead>
                  <TableHead>{t('approvals.table.target')}</TableHead>
                  <TableHead>{t('approvals.table.submitted')}</TableHead>
                  <TableHead>{t('approvals.table.evidence')}</TableHead>
                  <TableHead>{t('approvals.table.statusReviewer')}</TableHead>
                  <TableHead className="pe-6 text-end">{t('approvals.table.actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="ps-6 font-medium tabular-nums">
                      {r.code}
                      <span className="block text-xs font-normal text-muted-foreground">
                        {typeLabel(r.type)}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm">
                      <span className="block font-medium text-ink">{tr(r.learner.name, lang)}</span>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {r.learner.displayId}
                      </span>
                    </TableCell>
                    <TableCell className="min-w-44 max-w-56 text-sm whitespace-normal">
                      {targetOf(r)}
                    </TableCell>
                    <TableCell className="min-w-28 text-sm whitespace-normal tabular-nums">
                      {qDateTime(r.submittedAt)}
                    </TableCell>
                    <TableCell className="min-w-44 max-w-60 text-sm whitespace-normal text-ink-soft">
                      {tr(r.evidence.note, lang)}
                      {r.evidence.fileName ? (
                        <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                          <FileText aria-hidden className="size-3" /> {r.evidence.fileName}
                        </span>
                      ) : null}
                      {r.reason ? (
                        <span className="mt-1 block text-xs">
                          {t('approvals.reason', { reason: tr(r.reason, lang) })}
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell>
                      <StatusPill tone={STATUS_TONE[r.status]}>{statusLabel(r.status)}</StatusPill>
                      <span className="mt-1 block text-xs text-ink-soft">
                        {r.reviewer ? tr(r.reviewer, lang) : t('approvals.unassigned')}
                      </span>
                      {r.decidedAt ? (
                        <span className="mt-1 block text-xs text-muted-foreground tabular-nums">
                          {qDateTime(r.decidedAt)}
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell className="min-w-44 pe-6 text-end">
                      {r.status === 'pending' || r.status === 'info_requested' ? (
                        // Stacked, so the three actions fit beside the wrapped text columns.
                        <span className="grid justify-items-stretch gap-1.5">
                          <Button
                            size="sm"
                            onClick={() => setAction({ kind: 'approve', request: r })}
                          >
                            {t('approvals.actions.approve')}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setAction({ kind: 'reject', request: r })}
                          >
                            {t('approvals.actions.reject')}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setAction({ kind: 'request_info', request: r })}
                          >
                            {t('approvals.actions.requestInfo')}
                          </Button>
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          {t('approvals.decided')}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableFrame>
        )}
      </section>

      <ApproveDialog
        request={action?.kind === 'approve' ? action.request : null}
        pending={decide.isPending}
        onCancel={() => setAction(null)}
        onConfirm={(input) => action && submit('approve', action.request, input)}
      />
      <ReasonDialog
        open={action?.kind === 'reject'}
        onOpenChange={(open) => !open && setAction(null)}
        title={t('approvals.reject.title', {
          code: action?.request.code ?? t('approvals.requestFallback'),
        })}
        description={t('approvals.reject.description')}
        confirmLabel={t('approvals.reject.confirm')}
        destructive
        pending={decide.isPending}
        onConfirm={(reason) => action && submit('reject', action.request, { reason })}
      />
      <ReasonDialog
        open={action?.kind === 'request_info'}
        onOpenChange={(open) => !open && setAction(null)}
        title={t('approvals.requestInfo.title', {
          code: action?.request.code ?? t('approvals.requestFallback'),
        })}
        description={t('approvals.requestInfo.description')}
        confirmLabel={t('approvals.requestInfo.confirm')}
        pending={decide.isPending}
        onConfirm={(reason) => action && submit('request_info', action.request, { reason })}
      />
    </ManagePage>
  )
}
