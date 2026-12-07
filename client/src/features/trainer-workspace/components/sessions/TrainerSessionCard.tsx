import { Link } from '@tanstack/react-router'
import { ArrowRight, ClipboardList, MapPin, MonitorPlay } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { cardHover } from '@/components/motion/variants'
import { DateTile } from '@/features/sessions/components/DateTile'
import { tr } from '@/i18n/localised'
import { qatarTime } from '@/lib/format/qatar-time'
import type { TrainerSession } from '../../types'
import { useSessionLabels } from '../../utils/labels'
import { SeatMeter } from '../shared/SeatMeter'
import { SessionStatusBadge } from '../shared/SessionStatusBadge'

export function TrainerSessionCard({ session }: { session: TrainerSession }) {
  const reduce = useReducedMotion()
  const { t, i18n } = useTranslation('trainer')
  const labels = useSessionLabels()
  const Format = session.format === 'online' ? MonitorPlay : MapPin
  const closed = session.status === 'cancelled' || session.status === 'completed'
  return (
    <motion.div
      initial="rest"
      whileHover={reduce ? undefined : 'hover'}
      variants={cardHover}
      className="rounded-xl bg-card"
    >
      <Link
        to="/trainer/sessions/$sessionId"
        params={{ sessionId: session.id }}
        className="group flex flex-col gap-4 rounded-xl border p-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:flex-row sm:p-5"
      >
        <DateTile iso={session.startsAt} muted={closed} />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <SessionStatusBadge status={session.status} />
            <span className="text-xs text-muted-foreground">
              {t('sessions.card.programme', {
                code: session.code,
                programme: session.programmeCode,
              })}
            </span>
          </div>
          <p className="font-display text-xl leading-snug text-ink group-hover:text-teal-deep">
            {tr(session.title, i18n.language)}
          </p>
          <p className="inline-flex items-center gap-1.5 text-sm text-ink-soft">
            <Format aria-hidden className="size-4 text-teal" />
            {t('sessions.card.when', {
              time: qatarTime(session.startsAt),
              format: labels.format(session.format),
            })}{' '}
            {labels.location(session)}
          </p>
          {session.attendanceOutstanding > 0 ? (
            <p className="inline-flex items-center gap-1.5 text-sm text-maroon-deep">
              <ClipboardList aria-hidden className="size-4" />
              {t('sessions.card.outstanding', { count: session.attendanceOutstanding })}
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-end justify-between gap-4 sm:w-48 sm:flex-col sm:items-stretch">
          <SeatMeter
            confirmed={session.confirmed}
            capacity={session.capacity}
            waitlisted={session.waitlisted}
            className="flex-1 sm:flex-none"
          />
          <span className="inline-flex items-center gap-1 self-end text-sm font-medium text-teal">
            {t('sessions.card.manage')}{' '}
            <ArrowRight
              aria-hidden
              className="size-4 transition-transform group-hover:translate-x-1 rtl:-scale-x-100"
            />
          </span>
        </div>
      </Link>
    </motion.div>
  )
}
