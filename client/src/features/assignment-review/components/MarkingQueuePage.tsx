import { THRESHOLDS } from '@shared/constants'
import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, CheckCircle2, ClipboardCheck, CornerUpLeft, Inbox } from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StatCard } from '@/components/data/StatCard'
import { DemoBadge } from '@/components/layout/DemoBadge'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { LoadError } from '@/features/roleplay/components/LoadError'
import { markingQueueQuery } from '../queries/marking.queries'
import { QueueFilters, type QueueStatus } from './QueueFilters'
import { QueueList } from './QueueList'

const PAGE_SIZE = 25

/** Trainer marking queue (brief §10): only submissions within this trainer's scope. */
export function MarkingQueuePage() {
  const { t } = useTranslation('review')
  const [status, setStatus] = useState<QueueStatus>('open')
  const [programme, setProgramme] = useState<'all' | 'A' | 'B'>('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const deferredSearch = useDeferredValue(search.trim())

  const query = useQuery(
    markingQueueQuery({
      status,
      programme: programme === 'all' ? undefined : programme,
      search: deferredSearch || undefined,
      page,
      pageSize: PAGE_SIZE,
    }),
  )
  const counts = query.data?.counts
  const pages = query.data ? Math.max(1, Math.ceil(query.data.total / PAGE_SIZE)) : 1

  const pick = (next: QueueStatus) => {
    setStatus(next)
    setPage(1)
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        image="marking"
        title={t('queue.title')}
        description={t('queue.description', { pass: THRESHOLDS.assignmentPass })}
        actions={<DemoBadge compact />}
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label={t('queue.stats.toMark')}
          value={counts?.open ?? 0}
          icon={Inbox}
          isLoading={query.isPending}
          onClick={() => pick('open')}
        />
        <StatCard
          label={t('queue.stats.overdue')}
          value={counts?.overdue ?? 0}
          icon={AlertTriangle}
          tone="maroon"
          isLoading={query.isPending}
          description={t('queue.stats.overdueHint', { days: THRESHOLDS.markingOverdueDays })}
          onClick={() => pick('open')}
        />
        <StatCard
          label={t('queue.stats.returned')}
          value={counts?.returned ?? 0}
          icon={CornerUpLeft}
          tone="neutral"
          isLoading={query.isPending}
          onClick={() => pick('returned')}
        />
        <StatCard
          label={t('queue.stats.approved')}
          value={counts?.approved ?? 0}
          icon={CheckCircle2}
          tone="neutral"
          isLoading={query.isPending}
          onClick={() => pick('approved')}
        />
      </div>

      <section aria-labelledby="queue-heading" className="flex flex-col gap-4">
        <h2 id="queue-heading" className="sr-only">
          {t('queue.heading')}
        </h2>
        <QueueFilters
          status={status}
          counts={counts}
          programme={programme}
          search={search}
          onStatus={pick}
          onProgramme={(value) => {
            setProgramme(value)
            setPage(1)
          }}
          onSearch={(value) => {
            setSearch(value)
            setPage(1)
          }}
        />

        {query.isPending ? (
          <div className="grid gap-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-14 rounded-lg" />
            ))}
          </div>
        ) : query.isError ? (
          <LoadError what={t('queue.loadErrorWhat')} onRetry={() => query.refetch()} />
        ) : query.data.items.length === 0 ? (
          <EmptyState
            className="rounded-xl border bg-card"
            icon={deferredSearch ? ClipboardCheck : Inbox}
            title={
              deferredSearch ? t('queue.empty.noMatchTitle') : t(`queue.empty.${status}.title`)
            }
            description={
              deferredSearch
                ? t('queue.empty.noMatchBody', { search: deferredSearch })
                : t(`queue.empty.${status}.description`)
            }
            action={
              deferredSearch ? (
                <Button variant="outline" onClick={() => setSearch('')}>
                  {t('queue.empty.clearSearch')}
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <QueueList
              items={query.data.items}
              scoreColumn={status === 'returned' || status === 'approved'}
            />
            <nav
              aria-label={t('queue.pagesLabel')}
              className="flex flex-wrap items-center justify-between gap-3 text-sm"
            >
              <span className="text-muted-foreground">
                {t('queue.pageSummary', { count: query.data.total, page, pages })}
              </span>
              <span className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  {t('queue.previous')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  {t('queue.next')}
                </Button>
              </span>
            </nav>
          </>
        )}
      </section>
    </div>
  )
}
