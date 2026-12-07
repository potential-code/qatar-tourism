import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { BellOff, Mail, Send, Smartphone, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { StatCard } from '@/components/data/StatCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { SimulatedTag } from '@/components/layout/SimulatedTag'
import { Reveal } from '@/components/motion/Reveal'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { QueryErrorPanel } from '@/features/sessions/components/QueryErrorPanel'
import { type LogFilter, notificationLogQuery } from '../queries/notifications.queries'
import type { LogRow } from '../types'
import { NotificationEventCard } from './NotificationEventCard'

/**
 * Notification log (brief §11): every in-app message and demo email the trainer's session
 * changes produced, with delivery state. Emails are simulated; none is described as delivered.
 */
export function NotificationLogPage({ filter }: { filter: LogFilter }) {
  const { t } = useTranslation('notifications')
  const log = useQuery(notificationLogQuery(filter))
  const header = (
    <PageHeader
      title={t('log.title')}
      breadcrumbs={[
        { label: t('log.breadcrumbSessions'), to: '/trainer/sessions' },
        { label: t('log.title') },
      ]}
      description={t('log.description')}
    />
  )
  const chips = (
    <div className="flex flex-wrap items-center gap-2">
      <SimulatedTag label={t('log.simulatedNote')} />
      {filter.eventId ? (
        <Button asChild size="xs" variant="outline">
          <Link to="/trainer/sessions/notification-log" search={{ sessionId: filter.sessionId }}>
            {t('log.eventChip', { id: filter.eventId })} <X aria-label={t('log.clearEvent')} />
          </Link>
        </Button>
      ) : null}
      {filter.sessionId ? (
        <Button asChild size="xs" variant="outline">
          <Link to="/trainer/sessions/notification-log" search={{ eventId: filter.eventId }}>
            {t('log.oneSession')} <X aria-label={t('log.clearSession')} />
          </Link>
        </Button>
      ) : null}
    </div>
  )
  if (log.isPending) {
    return (
      <>
        {header}
        {chips}
        <div className="grid gap-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      </>
    )
  }
  if (log.isError)
    return (
      <>
        {header}
        <QueryErrorPanel error={log.error} onRetry={() => log.refetch()} />
      </>
    )

  const groups = new Map<string, LogRow[]>()
  for (const row of log.data.items)
    groups.set(row.eventId, [...(groups.get(row.eventId) ?? []), row])
  const emails = log.data.items.filter((r) => r.channel === 'email').length

  return (
    <>
      {header}
      {chips}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label={t('log.statEvents')} value={groups.size} icon={Send} />
        <StatCard
          label={t('log.statInApp')}
          value={log.data.items.length - emails}
          icon={Smartphone}
          tone="maroon"
        />
        <StatCard
          label={t('log.statEmails')}
          value={emails}
          icon={Mail}
          tone="neutral"
          description={t('log.statEmailsHint')}
        />
      </div>
      {groups.size === 0 ? (
        <div className="rounded-xl border border-dashed bg-card/60">
          <EmptyState icon={BellOff} title={t('log.emptyTitle')} description={t('log.emptyBody')} />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {[...groups.entries()].map(([eventId, rows], i) => (
            <Reveal key={eventId}>
              <NotificationEventCard
                eventId={eventId}
                rows={rows}
                defaultOpen={Boolean(filter.eventId) || i === 0}
              />
            </Reveal>
          ))}
        </div>
      )}
    </>
  )
}
