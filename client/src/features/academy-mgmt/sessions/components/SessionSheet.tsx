import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { CalendarClock, History, MapPin, Video } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SimulatedTag } from '@/components/layout/SimulatedTag'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { tr } from '@/i18n/localised'
import { ErrorPanel } from '../../hub/components/QueryStates'
import { StatusPill } from '../../hub/components/StatusPill'
import { humanise, qDateTime, qTime } from '../../hub/utils/format'
import { adminSessionDetailQuery, type SessionItem } from '../queries/sessions.queries'
import { AdminRoster } from './AdminRoster'
import { CapacityBar } from './CapacityBar'

export function SessionSheet({
  session,
  onClose,
}: {
  session: SessionItem | null
  onClose: () => void
}) {
  const { t, i18n } = useTranslation('mgmt')
  const lang = i18n.language
  const query = useQuery({
    ...adminSessionDetailQuery(session?.id ?? ''),
    enabled: Boolean(session),
  })
  return (
    <Sheet open={Boolean(session)} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
        {session ? (
          <>
            <SheetHeader className="border-b bg-sand/60 p-6">
              <p className="text-xs font-medium text-teal tabular-nums">
                {session.code} | {t('sessions.page.programmeCode', { code: session.programme })}
                {session.level ? ` | ${tr(session.level, lang)}` : ''}
              </p>
              <SheetTitle className="font-display text-2xl font-normal">
                {tr(session.title, lang)}
              </SheetTitle>
              <SheetDescription>
                {t('sessions.sheet.with', {
                  name: tr(session.trainerName, lang),
                  code: session.trainerCode,
                })}
              </SheetDescription>
              <div className="flex flex-wrap gap-2 pt-1">
                <StatusPill
                  tone={
                    session.status === 'cancelled'
                      ? 'bad'
                      : session.status === 'completed'
                        ? 'neutral'
                        : session.status === 'full'
                          ? 'warn'
                          : 'info'
                  }
                >
                  {humanise(session.status)}
                </StatusPill>
                {session.isCompletionGate ? (
                  <StatusPill tone="info">{t('sessions.sheet.completionGate')}</StatusPill>
                ) : (
                  <StatusPill tone="muted">{t('sessions.sheet.optional')}</StatusPill>
                )}
              </div>
            </SheetHeader>
            <div className="grid gap-6 p-6">
              <dl className="grid gap-3 text-sm">
                <div className="flex items-start gap-3">
                  <CalendarClock className="mt-0.5 size-4 text-teal" aria-hidden />
                  <div>
                    <dt className="sr-only">{t('sessions.sheet.when')}</dt>
                    <dd>
                      {t('sessions.sheet.timeRange', {
                        start: qDateTime(session.startsAt),
                        end: qTime(session.endsAt),
                      })}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  {session.format === 'online' ? (
                    <Video className="mt-0.5 size-4 text-teal" aria-hidden />
                  ) : (
                    <MapPin className="mt-0.5 size-4 text-teal" aria-hidden />
                  )}
                  <div className="grid gap-1">
                    <dt className="sr-only">{t('sessions.sheet.where')}</dt>
                    <dd>
                      {session.format === 'online' ? (
                        <span className="flex flex-wrap items-center gap-2">
                          {t('sessions.sheet.liveOnline', {
                            room: session.meetingRef ?? t('sessions.sheet.demoRoom'),
                          })}{' '}
                          <SimulatedTag label={t('sessions.sheet.demoAdapter')} />
                        </span>
                      ) : (
                        t('sessions.sheet.inPerson', {
                          place: [session.venue, session.room]
                            .filter(Boolean)
                            .map((part) => tr(part, lang))
                            .join(lang === 'ar' ? '، ' : ', '),
                        })
                      )}
                    </dd>
                  </div>
                </div>
              </dl>
              <CapacityBar
                used={session.confirmed + session.offered}
                capacity={session.capacity}
                waitlist={session.waitlisted}
              />

              {query.isPending ? (
                <Skeleton className="h-64" />
              ) : query.isError ? (
                <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
              ) : (
                <>
                  <p className="text-sm leading-relaxed text-ink/80">
                    {tr(query.data.description, lang)}
                  </p>
                  {query.data.cancelledReason ? (
                    <p className="rounded-lg bg-maroon-mist px-3 py-2 text-sm text-maroon-deep">
                      {t('sessions.sheet.cancelled', {
                        reason: tr(query.data.cancelledReason, lang),
                      })}
                    </p>
                  ) : null}
                  <section className="grid gap-2">
                    <h3 className="flex items-center gap-2 text-sm font-medium text-ink">
                      <History className="size-4 text-teal" aria-hidden />{' '}
                      {t('sessions.sheet.history')}
                    </h3>
                    {query.data.reschedules.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        {t('sessions.sheet.neverRescheduled')}
                      </p>
                    ) : (
                      <ol className="grid gap-2">
                        {query.data.reschedules.map((r) => (
                          <li key={r.id} className="rounded-xl border p-3 text-sm">
                            <p className="font-medium">
                              {t('sessions.sheet.moved', {
                                from: qDateTime(r.previousStartsAt),
                                to: qDateTime(r.newStartsAt),
                              })}
                            </p>
                            <p className="text-muted-foreground">
                              {t('sessions.sheet.notified', {
                                reason: tr(r.reason, lang),
                                count: r.affectedRsvps,
                                by: r.changedBy
                                  ? tr(r.changedBy, lang)
                                  : t('sessions.sheet.aTrainer'),
                              })}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {t('sessions.sheet.event', { id: r.eventId })}
                            </p>
                          </li>
                        ))}
                      </ol>
                    )}
                  </section>
                  <AdminRoster roster={query.data.roster} />
                </>
              )}
              <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
                {t('sessions.sheet.editingNote')}{' '}
                <Link
                  to={'/admin/reports/sessions' as never}
                  className="font-medium text-teal hover:underline"
                >
                  {t('sessions.sheet.editingLink')}
                </Link>
                .
              </p>
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
