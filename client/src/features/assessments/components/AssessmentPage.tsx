import type { ProgrammeCode } from '@shared/constants'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { Save } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { CourseLayout } from '@/features/learning/components/course/CourseLayout'
import { LoadError } from '@/features/learning/components/LoadError'
import { UnitSkeleton } from '@/features/learning/components/UnitPage'
import { WithProgramme } from '@/features/learning/components/WithProgramme'
import { journeyQuery } from '@/features/learning/queries/learning.queries'
import { errorText } from '@/features/learning/utils/errorText'
import { ApiError } from '@/lib/api-error'
import {
  type AssessmentKind,
  assessmentStateQuery,
  useStartAssessment,
} from '../queries/assessments.queries'
import type { AssessmentResult } from '../types'
import { kindLabel } from '../utils/format'
import { AssessmentResultView } from './AssessmentResultView'
import { AssessmentRunner } from './AssessmentRunner'
import { StartPanel } from './StartPanel'

/** Path-item kind of each assessment, to find its step in the course menu. */
const ITEM_KIND: Record<AssessmentKind, string> = {
  pre: 'assessment_pre',
  post: 'assessment_post',
  formative: 'assessment_formative',
}

/**
 * One assessment: start panel, runner, then result. From the Assessments tab it is a page of its
 * own; from the course menu (`inCourse`) it opens inside the course layout like a unit, so the
 * learner keeps the menu and the previous and next steps.
 */
export function AssessmentPage({
  kind,
  inCourse = false,
}: {
  kind: AssessmentKind
  inCourse?: boolean
}) {
  return (
    <WithProgramme
      skeleton={inCourse ? <UnitSkeleton /> : <Skeleton className="h-96 w-full rounded-xl" />}
    >
      {(ctx) =>
        inCourse ? (
          <CourseAssessment programme={ctx.programme} kind={kind} />
        ) : (
          <Assessment programme={ctx.programme} kind={kind} />
        )
      }
    </WithProgramme>
  )
}

function CourseAssessment({ programme, kind }: { programme: ProgrammeCode; kind: AssessmentKind }) {
  const { t } = useTranslation('assessments')
  const { t: tl } = useTranslation('learner')
  const journey = useQuery(journeyQuery(programme))
  const title = kindLabel(t, kind, programme)
  if (journey.isLoading) return <UnitSkeleton />
  if (journey.error || !journey.data) {
    return <LoadError error={journey.error} onRetry={() => void journey.refetch()} />
  }
  const step = journey.data.items.find((i) => i.kind === ITEM_KIND[kind])
  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <Breadcrumbs
        items={[{ label: tl('learning.page.title'), to: '/learner/learning' }, { label: title }]}
      />
      <CourseLayout
        journey={journey.data}
        programme={programme}
        currentId={step?.id ?? ''}
        nowLabel={title}
      >
        {(meta) => (
          <article className="flex min-w-0 flex-col gap-6">
            <Assessment programme={programme} kind={kind} inCourse />
            {meta.navigation}
          </article>
        )}
      </CourseLayout>
    </div>
  )
}

function Assessment({
  programme,
  kind,
  inCourse = false,
}: {
  programme: ProgrammeCode
  kind: AssessmentKind
  inCourse?: boolean
}) {
  const { t, i18n } = useTranslation('assessments')
  const state = useQuery(assessmentStateQuery(programme, kind))
  const start = useStartAssessment(programme, kind)
  const [fresh, setFresh] = useState<AssessmentResult | null>(null)
  const [retrying, setRetrying] = useState(false)
  const search = useSearch({ strict: false }) as { start?: boolean }
  const navigate = useNavigate()
  const autoStarted = useRef(false)
  const exitTo = inCourse ? '/learner/learning' : '/learner/assessments'

  // `?start=1` (from "Start pre-assessment" buttons) opens the baseline questions directly: the
  // button the learner pressed already said what happens. Only the untimed, no-pass-mark baseline,
  // and only when it has not been started or taken yet. The flag is then dropped from the URL.
  const data0 = state.data
  const shouldAutoStart =
    Boolean(search.start) &&
    kind === 'pre' &&
    Boolean(data0) &&
    !data0?.attempt &&
    !data0?.lastResult &&
    Boolean(data0?.availability.canStart)
  useEffect(() => {
    if (!search.start || !data0) return
    if (shouldAutoStart && !autoStarted.current) {
      autoStarted.current = true
      start.mutate(i18n.language, {
        onError: (e) =>
          toast.error(e instanceof ApiError ? errorText(e.message) : t('page.startFailed')),
      })
    }
    void navigate({
      to: '.',
      search: (prev: Record<string, unknown>) => ({ ...prev, start: undefined }),
      replace: true,
    } as never)
  }, [search.start, data0, shouldAutoStart, start, i18n.language, navigate, t])

  if (state.isLoading)
    return <Skeleton className="h-96 w-full rounded-xl" aria-label={t('page.loading')} />
  if (state.error || !state.data) {
    return (
      <LoadError
        error={state.error}
        onRetry={() => void state.refetch()}
        title={t('page.loadError')}
      />
    )
  }
  const data = state.data
  const title = kindLabel(t, kind, programme)
  const begin = () =>
    start.mutate(i18n.language, {
      onSuccess: () => {
        setFresh(null)
        setRetrying(false)
      },
      onError: (e) =>
        toast.error(e instanceof ApiError ? errorText(e.message) : t('page.startFailed')),
    })

  // Inside the course the course layout carries the breadcrumbs.
  const crumbs = inCourse ? null : (
    <Breadcrumbs
      items={[{ label: t('page.crumb'), to: '/learner/assessments' }, { label: title }]}
    />
  )
  const width = inCourse ? 'flex w-full flex-col gap-6' : 'mx-auto flex w-full flex-col gap-6'

  if (data.attempt) {
    return (
      <div className={`${width} ${inCourse ? '' : 'max-w-3xl'}`}>
        {crumbs}
        <h1 className="font-display text-3xl leading-tight font-light text-ink md:text-4xl">
          {title}
        </h1>
        <AssessmentRunner
          key={data.attempt.id}
          attempt={data.attempt}
          availability={data.availability}
          programme={programme}
          kind={kind}
          title={t('runner.title', { title, version: data.version })}
          exitAction={
            <Button asChild variant="ghost">
              <Link to={exitTo} search={{ programme }}>
                <Save aria-hidden /> {t('runner.saveExit')}
              </Link>
            </Button>
          }
          onSubmitted={(result) => setFresh(result)}
        />
      </div>
    )
  }

  const result = fresh ?? data.lastResult
  if (result && !retrying) {
    return (
      <div className={`${width} ${inCourse ? '' : 'max-w-4xl'}`}>
        {crumbs}
        <AssessmentResultView
          result={result}
          programme={programme}
          canRetry={result.canRetry}
          onRetry={begin}
          inCourse={inCourse}
        />
      </div>
    )
  }

  return (
    <div className={`${width} ${inCourse ? '' : 'max-w-4xl'}`}>
      {crumbs}
      <StartPanel
        data={data}
        programme={programme}
        title={title}
        pending={start.isPending}
        onStart={begin}
      />
    </div>
  )
}
