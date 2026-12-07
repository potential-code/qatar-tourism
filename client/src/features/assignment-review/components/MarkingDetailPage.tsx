import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { ShieldAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { DemoBadge } from '@/components/layout/DemoBadge'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { StatusPill } from '@/features/assignments/components/StatusPill'
import { VersionHistory } from '@/features/assignments/components/VersionHistory'
import { SUBMISSION_STATUS, type SubmissionStatus } from '@/features/assignments/utils/status'
import { LoadError } from '@/features/roleplay/components/LoadError'
import { tr } from '@/i18n/localised'
import { ApiError } from '@/lib/api-error'
import { markingDetailQuery } from '../queries/marking.queries'
import { FinalMarkCard } from './FinalMarkCard'
import { MarkingAuditTrail } from './MarkingAuditTrail'
import { MarkingForm } from './MarkingForm'
import { SubmissionContent } from './SubmissionContent'

/** Mark one submission: the work, its history and the rubric form or final mark. */
export function MarkingDetailPage({ submissionId }: { submissionId: string }) {
  const { t, i18n } = useTranslation('review')
  const navigate = useNavigate()
  const { data, isPending, isError, error, refetch } = useQuery(markingDetailQuery(submissionId))

  if (isPending) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-20 w-96 max-w-full" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Skeleton className="h-96 rounded-xl" />
          <Skeleton className="h-[560px] rounded-xl" />
        </div>
      </div>
    )
  }
  if (isError) {
    if (error instanceof ApiError && (error.status === 403 || error.status === 404)) {
      return (
        <EmptyState
          className="rounded-xl border bg-card"
          icon={ShieldAlert}
          variant="warning"
          title={error.status === 403 ? t('detail.notInScopeTitle') : t('detail.notFoundTitle')}
          description={error.status === 403 ? t('detail.notInScopeBody') : t('detail.notFoundBody')}
          action={
            <Button asChild>
              <Link to="/trainer/assignments">{t('detail.backToQueue')}</Link>
            </Button>
          }
        />
      )
    }
    return <LoadError what={t('detail.loadErrorWhat')} onRetry={() => refetch()} />
  }

  const current = data.current
  const status = current ? SUBMISSION_STATUS[current.status as SubmissionStatus] : null
  const open = current && !current.review
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumbs={[
          { label: t('detail.breadcrumbAssignments'), to: '/trainer/assignments' },
          {
            label: t('detail.breadcrumbVersion', {
              code: data.learner.learnerCode,
              version: current?.version ?? '',
            }),
          },
        ]}
        title={tr(data.learner.displayName, i18n.language)}
        description={t('detail.description', {
          code: data.learner.learnerCode,
          programme: data.programme.code,
          title: tr(data.assignment.title, i18n.language),
        })}
        actions={
          status && current ? (
            <StatusPill
              label={t(`status.${current.status as SubmissionStatus}`)}
              tone={status.tone}
            />
          ) : null
        }
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <SubmissionContent detail={data} />
          <section
            aria-labelledby="versions-heading"
            className="grid gap-4 rounded-xl border bg-card p-5 shadow-xs"
          >
            <h2 id="versions-heading" className="font-display text-xl font-light text-ink">
              {t('detail.versionHistory')}
            </h2>
            <VersionHistory
              versions={data.versions}
              currentId={data.id}
              onSelect={(id) =>
                navigate({ to: '/trainer/assignments/$submissionId', params: { submissionId: id } })
              }
            />
          </section>
          <MarkingAuditTrail versions={data.versions} />
        </div>
        <div className="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
          {/* Keyed so the form resets when another version opens. */}
          {open ? (
            <MarkingForm key={data.id} detail={data} />
          ) : (
            <FinalMarkCard key={data.id} detail={data} />
          )}
          <DemoBadge compact className="self-start" />
        </div>
      </div>
    </div>
  )
}
