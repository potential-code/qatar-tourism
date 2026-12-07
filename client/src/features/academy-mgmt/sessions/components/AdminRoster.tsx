import { learnerDisplayId } from '@shared/utils/identity'
import { ArrowDown, ArrowUp, Hourglass, Users } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { tr } from '@/i18n/localised'
import { ApiError } from '@/lib/api-error'
import { ReasonDialog } from '../../hub/components/ReasonDialog'
import { StatusPill } from '../../hub/components/StatusPill'
import { qDateTime } from '../../hub/utils/format'
import { type SessionDetail, useMoveWaitlistEntry } from '../queries/sessions.queries'

const ATTEND = {
  attended: 'good',
  late: 'warn',
  absent: 'bad',
  excused: 'muted',
  pending: 'info',
} as const

type RosterEntry = SessionDetail['roster'][number]

/**
 * The session roster as three lists (SPEC §5): Confirmed, Offered (seat reserved, waiting for the
 * learner's answer) and Waitlist. Only administrators reach this screen, so only here can the
 * waitlist priority be changed, one place at a time, with a mandatory reason that is audited.
 */
export function AdminRoster({ roster }: { roster: RosterEntry[] }) {
  const { t, i18n } = useTranslation('mgmt')
  const move = useMoveWaitlistEntry()
  const [pending, setPending] = useState<{ entry: RosterEntry; direction: 'up' | 'down' } | null>(
    null,
  )
  const confirmed = roster.filter((r) => r.status === 'confirmed')
  const offered = roster.filter((r) => r.status === 'offered')
  const waiting = roster
    .filter((r) => r.status === 'waitlisted')
    .sort((a, b) => (a.waitlistPosition ?? 0) - (b.waitlistPosition ?? 0))
  const inactive = roster.filter((r) => ['cancelled', 'moved'].includes(r.status))

  return (
    <div className="grid gap-6">
      <section className="grid gap-2" aria-labelledby="roster-confirmed">
        <h3 id="roster-confirmed" className="flex items-center gap-2 text-sm font-medium text-ink">
          <Users className="size-4 text-teal" aria-hidden />{' '}
          {t('sessions.roster.confirmedHeading', { count: confirmed.length })}
        </h3>
        {confirmed.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('sessions.roster.noConfirmed')}</p>
        ) : (
          <ul className="divide-y rounded-xl border">
            {confirmed.map((r) => (
              <li
                key={r.rsvpId}
                className="flex items-center justify-between gap-3 px-4 py-2 text-sm"
              >
                <Who entry={r} />
                {r.attendance ? (
                  <StatusPill tone={ATTEND[r.attendance]}>
                    {t(`sessions.attendance.${r.attendance}`)}
                  </StatusPill>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      {offered.length > 0 ? (
        <section className="grid gap-2" aria-labelledby="roster-offered">
          <h3 id="roster-offered" className="text-sm font-medium text-ink">
            {t('sessions.roster.offeredHeading', { count: offered.length })}
          </h3>
          <ul className="divide-y rounded-xl border border-warning/40">
            {offered.map((r) => (
              <li
                key={r.rsvpId}
                className="flex items-center justify-between gap-3 px-4 py-2 text-sm"
              >
                <Who entry={r} />
                <StatusPill tone="warn">
                  {t('sessions.roster.offerUntil', {
                    date: r.offerExpiresAt
                      ? qDateTime(r.offerExpiresAt)
                      : t('sessions.roster.theDeadline'),
                  })}
                </StatusPill>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="grid gap-2" aria-labelledby="roster-waitlist">
        <h3 id="roster-waitlist" className="flex items-center gap-2 text-sm font-medium text-ink">
          <Hourglass className="size-4 text-teal" aria-hidden />{' '}
          {t('sessions.roster.waitlistHeading', { count: waiting.length })}
        </h3>
        <p className="text-xs text-muted-foreground">{t('sessions.roster.waitlistNote')}</p>
        {waiting.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('sessions.roster.nobodyWaiting')}</p>
        ) : (
          <ol className="divide-y rounded-xl border">
            {waiting.map((r, index) => (
              <li
                key={r.rsvpId}
                className="flex items-center justify-between gap-3 px-4 py-2 text-sm"
              >
                <span className="flex items-center gap-3">
                  <span className="w-6 text-center font-display text-lg tabular-nums">
                    {r.waitlistPosition}
                  </span>
                  <Who entry={r} />
                </span>
                <span className="flex gap-1">
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={t('sessions.roster.moveUp', { name: tr(r.name, i18n.language) })}
                    disabled={index === 0}
                    onClick={() => setPending({ entry: r, direction: 'up' })}
                  >
                    <ArrowUp aria-hidden />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={t('sessions.roster.moveDown', { name: tr(r.name, i18n.language) })}
                    disabled={index === waiting.length - 1}
                    onClick={() => setPending({ entry: r, direction: 'down' })}
                  >
                    <ArrowDown aria-hidden />
                  </Button>
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      {inactive.length > 0 ? (
        <p className="text-xs text-muted-foreground">
          {t('sessions.roster.inactive', { count: inactive.length })}
        </p>
      ) : null}

      <ReasonDialog
        open={Boolean(pending)}
        onOpenChange={(open) => !open && setPending(null)}
        title={t('sessions.roster.overrideTitle')}
        description={
          pending
            ? t(
                pending.direction === 'up'
                  ? 'sessions.roster.overrideUp'
                  : 'sessions.roster.overrideDown',
                {
                  name: tr(pending.entry.name, i18n.language),
                  id: learnerDisplayId(pending.entry.learnerCode),
                },
              )
            : ''
        }
        confirmLabel={t('sessions.roster.moveLearner')}
        pending={move.isPending}
        onConfirm={async (reason) => {
          if (!pending) return
          try {
            await move.mutateAsync({
              rsvpId: pending.entry.rsvpId,
              direction: pending.direction,
              reason,
            })
            toast.success(t('sessions.roster.moved'), {
              description: t('sessions.roster.movedBody'),
            })
            setPending(null)
          } catch (error) {
            toast.error(error instanceof ApiError ? error.message : t('sessions.roster.moveFailed'))
          }
        }}
      />
    </div>
  )
}

function Who({ entry }: { entry: RosterEntry }) {
  const { i18n } = useTranslation()
  return (
    <span>
      <span className="font-medium">{tr(entry.name, i18n.language)}</span>{' '}
      <span className="text-xs text-muted-foreground tabular-nums">
        {learnerDisplayId(entry.learnerCode)}
      </span>
    </span>
  )
}
