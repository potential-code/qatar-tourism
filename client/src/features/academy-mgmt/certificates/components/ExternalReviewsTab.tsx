import { useQuery } from '@tanstack/react-query'
import { FileText } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { useDownloadEvidence } from '@/features/learner-record/queries/record.queries'
import { tr } from '@/i18n/localised'
import { ApiError } from '@/lib/api-error'
import type { ExternalCertificateView } from '@/services/external-certificates.service'
import { Field } from '../../hub/components/Field'
import { OptionSelect } from '../../hub/components/OptionSelect'
import { Panel } from '../../hub/components/Panel'
import { ErrorPanel, TableSkeleton } from '../../hub/components/QueryStates'
import { StatusPill, type Tone } from '../../hub/components/StatusPill'
import { qDate, qDateTime } from '../../hub/utils/format'
import { reviewsQuery, useReviewExternal } from '../queries/certificates-admin.queries'

const STATUS_TONE: Record<ExternalCertificateView['status'], Tone> = {
  pending: 'warn',
  verified: 'good',
  rejected: 'bad',
  info_requested: 'info',
}

const UNIT_KEYS = new Set(['hours', 'credits'])

type Action = 'approve' | 'reject' | 'request_info'

/**
 * External reviews: approve with the recognised amount, reject with a reason, or request
 * information. Reviewer and time are recorded; the same certificate is never credited twice.
 */
/** "hours" or "credits" in the active language; anything else is shown as stored. */
function useUnitLabel() {
  const { t } = useTranslation('integrations')
  return (unit: string) =>
    UNIT_KEYS.has(unit) ? t(`certs.units.${unit as 'hours' | 'credits'}`) : unit
}

export function ExternalReviewsTab() {
  const { t, i18n } = useTranslation('integrations')
  const unitLabel = useUnitLabel()
  const [status, setStatus] = useState('all')
  const query = useQuery(reviewsQuery(status))
  const evidence = useDownloadEvidence()
  const [target, setTarget] = useState<{ item: ExternalCertificateView; action: Action } | null>(
    null,
  )

  if (query.isError) return <ErrorPanel error={query.error} onRetry={() => void query.refetch()} />
  const rows = query.data?.items ?? []

  return (
    <Panel
      title={t('certs.reviews.title')}
      description={t('certs.reviews.description')}
      bodyClassName="grid gap-4 p-0"
    >
      <div className="grid gap-1.5 px-6 pt-5">
        <label htmlFor="review-status" className="text-sm font-medium">
          {t('certs.reviews.statusLabel')}
        </label>
        <OptionSelect
          id="review-status"
          value={status}
          onChange={(v) => setStatus(v ?? 'all')}
          className="h-10 w-56 rounded-lg bg-white"
          options={(['all', 'pending', 'info_requested', 'verified', 'rejected'] as const).map(
            (value) => ({ value, label: t(`certs.reviews.status.${value}`) }),
          )}
        />
      </div>
      {query.isPending ? (
        <TableSkeleton cols={6} rows={4} />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('certs.columns.request')}</TableHead>
              <TableHead>{t('certs.columns.learner')}</TableHead>
              <TableHead>{t('certs.columns.certificate')}</TableHead>
              <TableHead>{t('certs.columns.claimed')}</TableHead>
              <TableHead>{t('certs.columns.decision')}</TableHead>
              <TableHead className="text-end">{t('certs.columns.actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  {t('certs.reviews.empty')}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium whitespace-nowrap">
                    {item.requestCode ?? '—'}
                    <span className="block text-xs font-normal text-muted-foreground">
                      {qDate(item.submittedAt)}
                    </span>
                  </TableCell>
                  <TableCell>
                    {tr(item.learnerName, i18n.language)}
                    <span className="block text-xs text-muted-foreground">
                      {item.learnerDisplayId}
                    </span>
                  </TableCell>
                  <TableCell className="min-w-56">
                    {tr(item.title, i18n.language)}
                    <span className="block text-xs text-muted-foreground">
                      {tr(item.issuer, i18n.language)} · {item.externalRef}
                    </span>
                    {item.alreadyRecognised && item.status === 'pending' ? (
                      <span className="block text-xs font-medium text-destructive">
                        {t('certs.reviews.alreadyRecognised')}
                      </span>
                    ) : null}
                  </TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums">
                    {item.claimedAmount} {unitLabel(item.unit)}
                  </TableCell>
                  <TableCell className="min-w-48">
                    <StatusPill tone={STATUS_TONE[item.status]}>
                      {t(`certs.reviews.status.${item.status}`)}
                    </StatusPill>
                    {item.status !== 'pending' ? (
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {item.recognisedAmount !== null
                          ? t('certs.reviews.recognised', {
                              amount: item.recognisedAmount,
                              unit: unitLabel(item.unit),
                            })
                          : ''}
                        {tr(item.reviewerName, i18n.language) ?? t('certs.reviews.reviewer')}
                        {i18n.language === 'ar' ? '، ' : ', '}
                        {qDateTime(item.reviewedAt)}
                        {item.reason ? ` · ${tr(item.reason, i18n.language)}` : ''}
                      </span>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-end">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={evidence.isPending}
                        onClick={() =>
                          evidence.mutate(item.id, {
                            onError: () => toast.error(t('certs.reviews.evidenceFailed')),
                          })
                        }
                      >
                        <FileText aria-hidden /> {t('certs.reviews.evidence')}
                      </Button>
                      {item.status === 'pending' ? (
                        <>
                          <Button size="sm" onClick={() => setTarget({ item, action: 'approve' })}>
                            {t('certs.reviews.approve')}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setTarget({ item, action: 'request_info' })}
                          >
                            {t('certs.reviews.requestInfo')}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setTarget({ item, action: 'reject' })}
                          >
                            {t('certs.reviews.reject')}
                          </Button>
                        </>
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}
      <DecisionDialog target={target} onClose={() => setTarget(null)} />
    </Panel>
  )
}

function DecisionDialog({
  target,
  onClose,
}: {
  target: { item: ExternalCertificateView; action: Action } | null
  onClose: () => void
}) {
  const { t, i18n } = useTranslation('integrations')
  const unitLabel = useUnitLabel()
  const review = useReviewExternal()
  const [amount, setAmount] = useState('')
  const [reason, setReason] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [lastId, setLastId] = useState<string | null>(null)

  // Fresh form for each target.
  const key = target ? `${target.item.id}:${target.action}` : null
  if (key !== lastId) {
    setLastId(key)
    setAmount(target ? String(target.item.claimedAmount) : '')
    setReason('')
    setAttempted(false)
  }

  if (!target) return null
  const { item, action } = target
  const needsReason = action !== 'approve'
  const amountNumber = Number(amount)
  const amountError =
    action === 'approve' && !(amountNumber > 0 && amountNumber <= item.claimedAmount)
      ? t('certs.reviews.amountError', {
          claimed: item.claimedAmount,
          unit: unitLabel(item.unit),
        })
      : null
  const reasonError =
    needsReason && reason.trim().length < 5 ? t('certs.reviews.reasonError') : null

  const title =
    action === 'approve'
      ? t('certs.reviews.approveTitle')
      : action === 'reject'
        ? t('certs.reviews.rejectTitle')
        : t('certs.reviews.requestTitle')
  const submitLabel =
    action === 'approve'
      ? t('certs.reviews.approveSubmit')
      : action === 'reject'
        ? t('certs.reviews.rejectSubmit')
        : t('certs.reviews.requestSubmit')

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal">{title}</DialogTitle>
          <DialogDescription>
            {t('certs.reviews.dialogDescription', {
              title: tr(item.title, i18n.language),
              learner: tr(item.learnerName, i18n.language),
              id: item.learnerDisplayId,
              file: item.evidenceFileName ?? t('certs.reviews.none'),
            })}
          </DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={async (event) => {
            event.preventDefault()
            setAttempted(true)
            if (amountError || reasonError) return
            try {
              await review.mutateAsync({
                id: item.id,
                decision:
                  action === 'approve'
                    ? { action, recognisedAmount: amountNumber }
                    : { action, reason: reason.trim() },
              })
              toast.success(
                action === 'approve'
                  ? t('certs.reviews.approvedToast', {
                      amount: amountNumber,
                      unit: unitLabel(item.unit),
                    })
                  : action === 'reject'
                    ? t('certs.reviews.rejectedToast')
                    : t('certs.reviews.requestedToast'),
              )
              onClose()
            } catch (error) {
              toast.error(
                error instanceof ApiError
                  ? tr(error.message, i18n.language)
                  : t('certs.reviews.saveFailed'),
              )
            }
          }}
        >
          {action === 'approve' ? (
            <Field
              id="review-amount"
              label={t('certs.reviews.amountLabel', { unit: unitLabel(item.unit) })}
              hint={t('certs.reviews.amountHint', {
                claimed: item.claimedAmount,
                unit: unitLabel(item.unit),
              })}
              error={attempted ? amountError : null}
            >
              <Input
                id="review-amount"
                type="number"
                step="0.25"
                min={0}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </Field>
          ) : (
            <Field
              id="review-reason"
              label={
                action === 'reject'
                  ? t('certs.reviews.rejectReason')
                  : t('certs.reviews.requestReason')
              }
              error={attempted ? reasonError : null}
            >
              <Textarea
                id="review-reason"
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="rounded-lg"
              />
            </Field>
          )}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose} disabled={review.isPending}>
              {t('certs.reviews.cancel')}
            </Button>
            <Button type="submit" disabled={review.isPending}>
              {review.isPending ? t('certs.reviews.saving') : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
