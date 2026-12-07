import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { CrmEventView } from '@/services/crm/views'
import { StatusPill, type Tone } from '../../../hub/components/StatusPill'

const TONE: Record<CrmEventView['status'], Tone> = {
  processed: 'good',
  queued: 'warn',
  failed: 'bad',
  conflict: 'warn',
}

export function EventStatusPill({ status }: { status: CrmEventView['status'] }) {
  const { t } = useTranslation('integrations')
  return <StatusPill tone={TONE[status]}>{t(`crm.status.${status}`)}</StatusPill>
}

/** "CRM to LMS" with an arrow, so direction never relies on colour. The arrow mirrors in RTL. */
export function DirectionLabel({ source, destination }: { source: string; destination: string }) {
  const { t } = useTranslation('integrations')
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      {source}
      <ArrowRight
        aria-label={t('crm.direction.to')}
        className="size-3.5 text-muted-foreground rtl:-scale-x-100"
      />
      {destination}
    </span>
  )
}

/** English labels (kept for callers that need plain text); screens use `EventTypeLabel`. */
export const TYPE_LABEL: Record<CrmEventView['type'], string> = {
  enrolment: 'Enrolment',
  completion: 'Completion',
  examination: 'Examination',
  certification: 'Certification',
  licence: 'Licence status',
}

/** The event type in the active language. */
export function EventTypeLabel({ type }: { type: CrmEventView['type'] }) {
  const { t } = useTranslation('integrations')
  return <>{t(`crm.type.${type}`)}</>
}
