import { useQuery } from '@tanstack/react-query'
import { Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Skeleton } from '@/components/ui/skeleton'
import { impactQuery } from '../../queries/trainer.queries'

/** Shown before confirming (brief §10): how many active RSVPs will be told, and any clashes. */
export function AffectedSummary({
  sessionId,
  startsAt,
  endsAt,
}: {
  sessionId: string
  startsAt?: string
  endsAt?: string
}) {
  const impact = useQuery(impactQuery(sessionId, startsAt, endsAt))
  const { t } = useTranslation('trainer')
  if (impact.isPending) return <Skeleton className="h-16 rounded-xl" />
  if (impact.isError)
    return <p className="text-sm text-destructive">{t('sessions.affected.loadFailed')}</p>
  const { confirmed, waitlisted, conflicts } = impact.data
  return (
    <div
      className="flex gap-3 rounded-xl border border-maroon/15 bg-maroon-mist/60 p-4 text-sm text-maroon-deep"
      aria-live="polite"
    >
      <Users aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="grid gap-1">
        <p>
          <span className="font-display text-2xl tabular-nums">{confirmed}</span>{' '}
          {t('sessions.affected.willNotify', { count: confirmed })}
          {waitlisted > 0 ? ` ${t('sessions.affected.waitlist', { count: waitlisted })}` : ''}
        </p>
        {conflicts.length > 0 ? (
          <p>
            {t('sessions.affected.conflicts', {
              count: conflicts.length,
              names: conflicts.join(', '),
            })}
          </p>
        ) : null}
      </div>
    </div>
  )
}
