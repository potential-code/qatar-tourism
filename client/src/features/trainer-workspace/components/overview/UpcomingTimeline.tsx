import { Link } from '@tanstack/react-router'
import { CalendarPlus } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { CornerPattern } from '@/components/brand/CornerPattern'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { DateTile } from '@/features/sessions/components/DateTile'
import { tr } from '@/i18n/localised'
import { qatarTime, qatarTimeLabel, relativeTo } from '@/lib/format/qatar-time'
import type { OverviewData } from '../../types'
import { useSessionLabels } from '../../utils/labels'
import { SeatMeter } from '../shared/SeatMeter'
import { SessionStatusBadge } from '../shared/SessionStatusBadge'

/** Upcoming sessions as a vertical timeline, each row opening the session. */
export function UpcomingTimeline({ data }: { data: OverviewData }) {
  const reduce = useReducedMotion()
  const { t, i18n } = useTranslation('trainer')
  const labels = useSessionLabels()
  return (
    <section
      className="relative isolate overflow-hidden flex flex-col gap-4 rounded-xl border bg-gradient-to-br from-white to-teal-mist p-5 md:p-6"
      aria-labelledby="upcoming-heading"
    >
      <CornerPattern side="a" />
      <div className="flex items-center justify-between gap-3">
        <h2 id="upcoming-heading" className="font-display text-2xl font-light text-ink">
          {t('overview.timeline.heading')}
        </h2>
        <Button asChild size="sm" variant="outline">
          <Link to="/trainer/sessions">{t('overview.timeline.all')}</Link>
        </Button>
      </div>
      {data.upcoming.length === 0 ? (
        <EmptyState
          icon={CalendarPlus}
          title={t('overview.timeline.emptyTitle')}
          description={t('overview.timeline.emptyBody')}
          action={
            <Button asChild>
              <Link to="/trainer/sessions/new">{t('overview.timeline.create')}</Link>
            </Button>
          }
        />
      ) : (
        <ol className="relative flex flex-col gap-3 before:absolute before:inset-y-3 before:start-8 before:w-px before:bg-stone">
          {data.upcoming.map((s, i) => (
            <motion.li
              key={s.id}
              initial={reduce ? false : { opacity: 0, x: i18n.dir() === 'rtl' ? 12 : -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link
                to="/trainer/sessions/$sessionId"
                params={{ sessionId: s.id }}
                className="group relative flex gap-4 rounded-xl p-2 transition-colors hover:bg-sand focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <DateTile iso={s.startsAt} className="relative z-10 bg-white" />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <SessionStatusBadge status={s.status} />
                    <span className="text-xs text-muted-foreground">
                      {s.code}, {relativeTo(s.startsAt, data.now)}
                    </span>
                  </div>
                  <p className="font-display text-lg leading-snug text-ink group-hover:text-teal-deep">
                    {tr(s.title, i18n.language)}
                  </p>
                  <p className="text-sm text-ink-soft">
                    {qatarTime(s.startsAt)} {qatarTimeLabel()}. {labels.format(s.format)},{' '}
                    {labels.location(s)}
                  </p>
                  <SeatMeter
                    confirmed={s.confirmed}
                    capacity={s.capacity}
                    waitlisted={s.waitlisted}
                    className="max-w-sm"
                  />
                </div>
              </Link>
            </motion.li>
          ))}
        </ol>
      )}
    </section>
  )
}
