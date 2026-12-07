import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Search, ShieldCheck, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/layout/PageHeader'
import { EmptyState } from '@/components/ui/empty-state'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { QueryErrorPanel } from '@/features/sessions/components/QueryErrorPanel'
import { tr } from '@/i18n/localised'
import { qatarDateShort } from '@/lib/format/qatar-time'
import { learnersQuery } from '../../queries/trainer.queries'
import { useSessionLabels } from '../../utils/labels'
import { WorkspaceSkeleton } from '../shared/WorkspaceSkeleton'

/** Assigned learners (brief §10–11): learner ID and permitted display name only, no contact data. */
export function AssignedLearnersPage() {
  const { t, i18n } = useTranslation('trainer')
  const lang = i18n.language
  const labels = useSessionLabels()
  const learners = useQuery(learnersQuery())
  const [search, setSearch] = useState('')
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const items = learners.data?.items ?? []
    return q
      ? items.filter(
          (l) =>
            l.learnerCode.toLowerCase().includes(q) ||
            l.displayName.toLowerCase().includes(q) ||
            tr(l.displayName, lang).toLowerCase().includes(q),
        )
      : items
  }, [learners.data, search, lang])

  const header = (
    <PageHeader
      image="trainerLearners"
      title={t('learners.title')}
      description={t('learners.description')}
    />
  )
  if (learners.isPending)
    return (
      <>
        {header}
        <WorkspaceSkeleton rows={6} />
      </>
    )
  if (learners.isError)
    return (
      <>
        {header}
        <QueryErrorPanel error={learners.error} onRetry={() => learners.refetch()} />
      </>
    )

  return (
    <>
      {header}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid w-full max-w-sm gap-2">
          <Label htmlFor="learner-search">{t('learners.search')}</Label>
          <div className="relative">
            <Search
              aria-hidden
              className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="learner-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ps-9"
            />
          </div>
        </div>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <ShieldCheck aria-hidden className="size-4 text-teal" /> {t('learners.privacy')}
        </p>
      </div>
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card/60">
          <EmptyState
            icon={Users}
            title={search ? t('learners.noMatchTitle') : t('learners.noneTitle')}
            description={search ? t('learners.noMatchBody') : t('learners.noneBody')}
          />
        </div>
      ) : (
        <section
          aria-label={t('learners.sectionAria', { count: filtered.length })}
          className="overflow-x-auto rounded-xl border bg-card shadow-xs"
        >
          <table className="w-full min-w-[720px] text-sm">
            <caption className="sr-only">{t('learners.caption')}</caption>
            <thead className="bg-sand text-xs text-muted-foreground">
              <tr>
                {(
                  [
                    'learnerId',
                    'displayName',
                    'latestSession',
                    'booking',
                    'attendance',
                    'score',
                  ] as const
                ).map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 text-start font-medium">
                    {t(`learners.cols.${h}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((l) => (
                <tr key={l.learnerCode}>
                  <td className="px-4 py-3 font-medium tabular-nums">{l.learnerCode}</td>
                  <td className="px-4 py-3">{tr(l.displayName, lang)}</td>
                  <td className="px-4 py-3">
                    <Link
                      to="/trainer/attendance/$sessionId"
                      params={{ sessionId: l.latestSession.id }}
                      className="text-teal hover:underline"
                    >
                      {tr(l.latestSession.title, lang)}
                    </Link>
                    <span className="block text-xs text-muted-foreground">
                      {qatarDateShort(l.latestSession.startsAt)}
                      {lang === 'ar' ? '، ' : ', '}
                      {l.latestSession.code}
                    </span>
                  </td>
                  <td className="px-4 py-3">{labels.rsvp(l.latestSession.rsvpStatus)}</td>
                  <td className="px-4 py-3">
                    {l.attendance ? labels.attendance(l.attendance) : t('learners.notRecorded')}
                  </td>
                  <td className="px-4 py-3">
                    {l.score
                      ? `${l.score.total}/100 ${
                          l.score.status === 'final'
                            ? l.score.passed
                              ? t('learners.pass')
                              : t('learners.belowPass')
                            : t('learners.draft')
                        }`
                      : t('learners.notScored')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  )
}
