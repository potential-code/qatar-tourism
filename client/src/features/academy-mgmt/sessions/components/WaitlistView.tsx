import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Hourglass } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { tr } from '@/i18n/localised'
import { ErrorPanel, TableSkeleton } from '../../hub/components/QueryStates'
import { StatusPill } from '../../hub/components/StatusPill'
import { TableFrame } from '../../hub/components/TableFrame'
import { qDateTime } from '../../hub/utils/format'
import { waitlistQuery } from '../queries/sessions.queries'

/**
 * Waitlisted learners across upcoming sessions: the list the dashboard's Waitlisted learners
 * count opens (`?view=waitlist`). Offered learners hold a reserved seat and are included.
 */
export function WaitlistView() {
  const { t, i18n } = useTranslation('mgmt')
  const lang = i18n.language
  const query = useQuery(waitlistQuery())
  const items = query.data?.items ?? []

  return (
    <section className="overflow-hidden rounded-xl border bg-card shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-6 py-4">
        <div className="grid gap-0.5">
          <h2 className="font-display text-xl font-normal text-ink">
            {t('sessions.waitlist.title')}
          </h2>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {query.data
              ? t('sessions.waitlist.summary', {
                  learners: t('sessions.waitlist.learners', { count: query.data.learners }),
                  places: t('sessions.waitlist.places', { count: items.length }),
                })
              : t('sessions.waitlist.loading')}
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/admin/manage/sessions" search={{}}>
            {t('sessions.waitlist.showAll')}
          </Link>
        </Button>
      </div>
      {query.isPending ? (
        <TableSkeleton cols={5} />
      ) : query.isError ? (
        <div className="p-6">
          <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Hourglass}
          title={t('sessions.waitlist.emptyTitle')}
          description={t('sessions.waitlist.emptyBody')}
        />
      ) : (
        <TableFrame label={t('sessions.waitlist.title')}>
          <Table>
            <TableHeader>
              <TableRow className="bg-sand/60 hover:bg-sand/60">
                <TableHead className="ps-6">{t('sessions.columns.learner')}</TableHead>
                <TableHead>{t('sessions.columns.session')}</TableHead>
                <TableHead>{t('sessions.columns.qatarTime')}</TableHead>
                <TableHead>{t('sessions.columns.place')}</TableHead>
                <TableHead className="pe-6">{t('sessions.columns.status')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((e) => (
                <TableRow key={e.rsvpId}>
                  <TableCell className="ps-6 text-sm">
                    <span className="block font-medium text-ink">{tr(e.name, lang)}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {e.learnerDisplayId}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm">
                    <span className="block">{tr(e.sessionTitle, lang)}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {e.sessionCode}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm tabular-nums">{qDateTime(e.startsAt)}</TableCell>
                  <TableCell className="text-sm tabular-nums">
                    {e.position ?? t('sessions.waitlist.offer')}
                  </TableCell>
                  <TableCell className="pe-6">
                    {e.status === 'offered' ? (
                      <StatusPill tone="warn">
                        {e.offerExpiresAt
                          ? t('sessions.waitlist.seatOfferedUntil', {
                              date: qDateTime(e.offerExpiresAt),
                            })
                          : t('sessions.waitlist.seatOffered')}
                      </StatusPill>
                    ) : (
                      <StatusPill tone="info">{t('sessions.waitlist.waitlisted')}</StatusPill>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableFrame>
      )}
    </section>
  )
}
