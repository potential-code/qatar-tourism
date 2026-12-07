import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { tr } from '@/i18n/localised'
import type { CrmEventView } from '@/services/crm/views'
import { qDateTime } from '../../../hub/utils/format'
import { DirectionLabel, EventStatusPill, EventTypeLabel } from './status'

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[8rem_1fr] gap-3 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words text-ink">{children}</dd>
    </div>
  )
}

/** One event: id, type, timestamp, source, destination, learner, entity, payload and result. */
export function EventDetailDialog({
  event,
  onClose,
}: {
  event: CrmEventView | null
  onClose: () => void
}) {
  const { t, i18n } = useTranslation(['integrations', 'common'])
  const lang = i18n.language
  return (
    <Dialog open={event !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl">
        {event ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-2xl font-normal">
                {event.eventId}: <EventTypeLabel type={event.type} />
              </DialogTitle>
              <DialogDescription>{t('crm.detail.description')}</DialogDescription>
            </DialogHeader>
            <dl className="grid gap-2.5">
              <Row label={t('crm.detail.eventId')}>{event.eventId}</Row>
              <Row label={t('crm.detail.type')}>
                <EventTypeLabel type={event.type} />
              </Row>
              <Row label={t('crm.detail.timestamp')}>
                {t('crm.detail.qatarTime', { at: qDateTime(event.occurredAt) })}
              </Row>
              <Row label={t('crm.detail.source')}>{event.source}</Row>
              <Row label={t('crm.detail.destination')}>{event.destination}</Row>
              <Row label={t('crm.detail.direction')}>
                <DirectionLabel source={event.source} destination={event.destination} />
              </Row>
              <Row label={t('crm.detail.learnerId')}>
                {event.learnerDisplayId ?? t('crm.detail.notMatched')}
                {event.learnerName ? ` (${tr(event.learnerName, lang)})` : ''}
                {event.externalLearnerId
                  ? t('crm.detail.crmId', { id: event.externalLearnerId })
                  : ''}
              </Row>
              <Row label={t('crm.detail.entity')}>
                {event.entityLabel ? tr(event.entityLabel, lang) : t('crm.detail.noneYet')}
              </Row>
              <Row label={t('crm.detail.result')}>
                <span className="inline-flex flex-wrap items-center gap-2">
                  <EventStatusPill status={event.status} />
                  {t('crm.detail.attempts', { count: event.attempts })}
                </span>
              </Row>
              {event.error ? (
                <Row label={t('crm.detail.message')}>{tr(event.error, lang)}</Row>
              ) : null}
            </dl>
            <div className="grid gap-1.5">
              <p className="text-sm font-medium text-ink">{t('crm.detail.payload')}</p>
              <pre
                // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region needs keyboard focus
                tabIndex={0}
                dir="ltr"
                className="max-h-56 overflow-auto rounded-lg bg-slate-900 p-4 text-start text-xs text-slate-100"
              >
                {event.payloadPreview}
              </pre>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={onClose}>
                {t('common:actions.close')}
              </Button>
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
