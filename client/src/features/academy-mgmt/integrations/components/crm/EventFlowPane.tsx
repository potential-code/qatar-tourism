import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, Building2, GraduationCap } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useIsRtl } from '@/i18n/useDirection'
import { cn } from '@/lib/utils'
import type { CrmEventView } from '@/services/crm/views'
import { Panel } from '../../../hub/components/Panel'
import { CardsSkeleton, ErrorPanel } from '../../../hub/components/QueryStates'
import { qDateTime } from '../../../hub/utils/format'
import { crmEventsQuery } from '../../queries/integrations.queries'
import { EventDetailDialog } from './EventDetailDialog'
import { EventStatusPill, EventTypeLabel } from './status'

/**
 * A track of moving dots. With reduced motion the dots stand still and the arrow stays.
 * In RTL the panels swap sides, so the arrow and the dots mirror.
 */
function AnimatedArrow({ direction: logical }: { direction: 'right' | 'left' }) {
  const reduce = useReducedMotion()
  const rtl = useIsRtl()
  const direction = rtl ? (logical === 'right' ? 'left' : 'right') : logical
  const Arrow = direction === 'right' ? ArrowRight : ArrowLeft
  return (
    <div
      aria-hidden
      className={cn(
        'relative flex h-6 items-center text-teal',
        direction === 'left' && 'flex-row-reverse',
      )}
    >
      <div className="relative h-0.5 grow overflow-hidden rounded-full bg-teal/25">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute top-0 h-0.5 w-6 rounded-full bg-teal"
            style={{ left: reduce ? `${i * 33 + 8}%` : '-2rem' }}
            animate={reduce ? undefined : { left: rtl ? ['110%', '-10%'] : ['-10%', '110%'] }}
            transition={{
              duration: 2.4,
              repeat: Number.POSITIVE_INFINITY,
              ease: 'linear',
              delay: i * 0.8,
            }}
          />
        ))}
      </div>
      <Arrow className="size-5 shrink-0" />
    </div>
  )
}

function EventCard({ event, onOpen }: { event: CrmEventView; onOpen: () => void }) {
  const { t } = useTranslation('integrations')
  return (
    <button
      type="button"
      onClick={onOpen}
      className="grid w-full gap-1 rounded-lg border bg-card px-3 py-2 text-start text-sm shadow-xs transition-colors hover:border-teal/40 hover:bg-teal-mist/40 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <span className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium text-ink">
          {event.eventId}: <EventTypeLabel type={event.type} />
        </span>
        <EventStatusPill status={event.status} />
      </span>
      <span className="text-xs text-muted-foreground">
        {event.learnerDisplayId ?? event.externalLearnerId ?? t('crm.flow.unmatched')} ·{' '}
        {qDateTime(event.occurredAt)}
      </span>
    </button>
  )
}

function SidePanel({
  title,
  icon,
  items,
}: {
  title: string
  icon: React.ReactNode
  items: string[]
}) {
  return (
    <div className="grid content-start gap-3 rounded-xl border bg-sand/50 p-4">
      <p className="flex items-center gap-2 font-medium text-ink">
        <span aria-hidden className="text-teal">
          {icon}
        </span>
        {title}
      </p>
      <ul className="grid gap-1 text-xs text-muted-foreground">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  )
}

/** Event Flow: CRM and LMS panels, animated directional arrows and clickable event cards. */
export function EventFlowPane() {
  const { t } = useTranslation('integrations')
  const query = useQuery(crmEventsQuery())
  const [open, setOpen] = useState<CrmEventView | null>(null)
  if (query.isPending) return <CardsSkeleton count={3} />
  if (query.isError) return <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
  const inbound = query.data.filter((e) => e.direction === 'crm_to_lms').slice(0, 6)
  const outbound = query.data.filter((e) => e.direction === 'lms_to_crm').slice(0, 6)

  return (
    <Panel title={t('crm.flow.title')} description={t('crm.flow.description')}>
      <div className="grid gap-5 lg:grid-cols-[14rem_1fr_14rem]">
        <SidePanel
          title={t('crm.flow.crmPanel')}
          icon={<Building2 className="size-4" />}
          items={[
            t('crm.flow.crmItems.learner'),
            t('crm.flow.crmItems.codes'),
            t('crm.flow.crmItems.records'),
            t('crm.flow.crmItems.licence'),
          ]}
        />
        <div className="grid gap-6">
          <section aria-label={t('crm.flow.inboundLabel')} className="grid gap-3">
            <p className="text-sm font-medium text-ink">{t('crm.direction.crmToLms')}</p>
            <AnimatedArrow direction="right" />
            {inbound.map((e) => (
              <EventCard key={e.eventId} event={e} onOpen={() => setOpen(e)} />
            ))}
            {inbound.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t('crm.flow.empty')}</p>
            ) : null}
          </section>
          <section aria-label={t('crm.flow.outboundLabel')} className="grid gap-3">
            <p className="text-sm font-medium text-ink">{t('crm.direction.lmsToCrm')}</p>
            <AnimatedArrow direction="left" />
            {outbound.map((e) => (
              <EventCard key={e.eventId} event={e} onOpen={() => setOpen(e)} />
            ))}
            {outbound.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t('crm.flow.empty')}</p>
            ) : null}
          </section>
        </div>
        <SidePanel
          title={t('crm.flow.lmsPanel')}
          icon={<GraduationCap className="size-4" />}
          items={[
            t('crm.flow.lmsItems.learner'),
            t('crm.flow.lmsItems.enrolments'),
            t('crm.flow.lmsItems.results'),
            t('crm.flow.lmsItems.credentials'),
          ]}
        />
      </div>
      <EventDetailDialog event={open} onClose={() => setOpen(null)} />
    </Panel>
  )
}
