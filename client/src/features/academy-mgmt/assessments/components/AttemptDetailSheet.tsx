import { useQuery } from '@tanstack/react-query'
import { CircleCheck, CircleX, Gift, History, Timer } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { tr } from '@/i18n/localised'
import { ApiError } from '@/lib/api-error'
import { ErrorPanel } from '../../hub/components/QueryStates'
import { ReasonDialog } from '../../hub/components/ReasonDialog'
import { StatusPill } from '../../hub/components/StatusPill'
import { attemptDetailQuery, useGrantAttempt } from '../queries/assessments.queries'
import { instant, useAssessLabels } from '../utils/labels'

/** Audit actions shown in the trail; the label keys live in `integrations:assess.detail.actions`. */
const ACTIONS: Record<string, 'grant' | 'autoSubmit'> = {
  'assessment.grant_attempt': 'grant',
  'assessment.auto_submit': 'autoSubmit',
}

/** One attempt: the frozen snapshot, the learner's standing, extra-attempt grants and the audit trail. */
export function AttemptDetailSheet({
  attemptId,
  onClose,
}: {
  attemptId: string | null
  onClose: () => void
}) {
  const { t, i18n } = useTranslation('integrations')
  const lang = i18n.language
  const L = useAssessLabels()
  const actionLabel = (action: string) => {
    const key = ACTIONS[action]
    return key ? t(`assess.detail.actions.${key}`) : action
  }
  const query = useQuery(attemptDetailQuery(attemptId))
  const grant = useGrantAttempt()
  const [granting, setGranting] = useState(false)
  const d = query.data

  const confirmGrant = (reason: string) => {
    if (!attemptId) return
    grant.mutate(
      { attemptId, reason },
      {
        onSuccess: () => {
          toast.success(t('assess.detail.toastGranted'), {
            description: t('assess.detail.toastGrantedDescription'),
          })
          setGranting(false)
        },
        onError: (e) =>
          toast.error(e instanceof ApiError ? tr(e.message, lang) : t('assess.detail.grantFailed')),
      },
    )
  }

  return (
    <Sheet open={attemptId !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle className="font-display text-2xl font-normal">
            {d
              ? t('assess.detail.title', {
                  name: tr(d.learner.name, lang),
                  no: d.attempt.attemptNo,
                })
              : t('assess.detail.titleFallback')}
          </SheetTitle>
          <SheetDescription>
            {d
              ? t('assess.detail.description', {
                  id: d.learner.displayId,
                  programme: d.programme,
                  title: tr(d.assessmentTitle, lang),
                })
              : t('assess.detail.loading')}
          </SheetDescription>
        </SheetHeader>
        <div className="grid gap-6 px-4 pb-6">
          {query.isPending ? (
            <Skeleton className="h-64 w-full rounded-xl" />
          ) : query.isError ? (
            <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
          ) : d ? (
            <>
              <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                <Stat
                  label={t('assess.detail.stats.score')}
                  value={d.attempt.score === null ? t('assess.detail.none') : `${d.attempt.score}%`}
                />
                <Stat
                  label={t('assess.detail.stats.passMark')}
                  value={
                    d.attempt.passMark === null ? t('assess.detail.none') : `${d.attempt.passMark}%`
                  }
                />
                <Stat
                  label={t('assess.detail.stats.ruleVersion')}
                  value={
                    d.attempt.ruleVersion ? `v${d.attempt.ruleVersion}` : t('assess.detail.seeded')
                  }
                />
                <Stat
                  label={t('assess.detail.stats.started')}
                  value={instant(d.attempt.startedAt)}
                />
                <Stat
                  label={t('assess.detail.stats.submitted')}
                  value={instant(d.attempt.submittedAt)}
                />
                <Stat
                  label={t('assess.detail.stats.deadline')}
                  value={instant(d.attempt.deadlineAt)}
                />
              </dl>
              {d.attempt.autoSubmitted ? (
                <p className="flex items-center gap-2 rounded-lg bg-warning/10 p-3 text-sm">
                  <Timer aria-hidden className="size-4" /> {t('assess.detail.autoSubmitted')}
                </p>
              ) : null}

              <section
                className="grid gap-2 rounded-lg border p-4 text-sm"
                aria-label={t('assess.detail.standingAria')}
              >
                <h3 className="font-medium text-ink">{t('assess.detail.standing')}</h3>
                <p>
                  {t('assess.detail.counted', {
                    outcome: d.standing.passed
                      ? t('assess.detail.passed')
                      : t('assess.detail.notPassed'),
                    score:
                      d.standing.counted === null
                        ? t('assess.detail.countedNone')
                        : `${d.standing.counted}%`,
                    policy: L.policy[d.standing.scorePolicy],
                  })}
                  {d.standing.attemptLimit !== null
                    ? t(
                        d.standing.extraGranted
                          ? 'assess.detail.attemptsUsedGranted'
                          : 'assess.detail.attemptsUsed',
                        {
                          used: d.standing.used,
                          total: d.standing.attemptLimit + d.standing.extraGranted,
                          granted: d.standing.extraGranted,
                        },
                      )
                    : ''}
                </p>
                {d.standing.canGrant ? (
                  <Button className="w-fit" variant="outline" onClick={() => setGranting(true)}>
                    <Gift /> {t('assess.detail.grant')}
                  </Button>
                ) : d.standing.attemptLimit !== null && !d.standing.passed ? (
                  <p className="text-muted-foreground">
                    {d.standing.remaining
                      ? t('assess.detail.stillAvailable')
                      : t('assess.detail.waiting')}
                  </p>
                ) : null}
              </section>

              <section aria-label={t('assess.detail.snapshotAria')} className="grid gap-3">
                <h3 className="font-medium text-ink">
                  {d.hasSnapshot ? t('assess.detail.snapshot') : t('assess.detail.snapshotSeeded')}
                </h3>
                {d.hasSnapshot ? (
                  <p className="text-xs text-muted-foreground">{t('assess.detail.frozen')}</p>
                ) : null}
                <ol className="grid gap-3">
                  {d.questions.map((q, i) => (
                    <li key={q.questionId} className="rounded-lg border p-3 text-sm">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-medium text-ink tabular-nums">{i + 1}.</span>
                        {q.questionId} · v{q.version} · {L.language[q.language]} ·{' '}
                        {L.competency[q.competency]} · {L.difficulty[q.difficulty]}
                        <StatusPill tone={q.isCorrect ? 'good' : 'bad'}>
                          {q.selected.length === 0
                            ? t('assess.detail.notAnswered')
                            : q.isCorrect
                              ? t('assess.detail.correct')
                              : t('assess.detail.notCorrect')}
                        </StatusPill>
                      </div>
                      <p
                        lang={q.language}
                        dir={q.language === 'ar' ? 'rtl' : 'ltr'}
                        className="mt-1.5 font-medium"
                      >
                        {q.prompt}
                      </p>
                      <ul
                        lang={q.language}
                        dir={q.language === 'ar' ? 'rtl' : 'ltr'}
                        className="mt-1.5 grid gap-1"
                      >
                        {q.options.map((o) => {
                          const correct = q.correct.includes(o.key)
                          const chosen = q.selected.includes(o.key)
                          return (
                            <li key={o.key} className="flex items-start gap-2">
                              {correct ? (
                                <CircleCheck
                                  aria-hidden
                                  className="mt-0.5 size-4 shrink-0 text-success"
                                />
                              ) : chosen ? (
                                <CircleX
                                  aria-hidden
                                  className="mt-0.5 size-4 shrink-0 text-destructive"
                                />
                              ) : (
                                <span className="size-4 shrink-0" />
                              )}
                              <span
                                className={
                                  chosen ? 'font-medium text-ink' : 'text-muted-foreground'
                                }
                              >
                                {o.text}
                                {correct ? (
                                  <span className="sr-only">
                                    {t('assess.detail.correctAnswer')}
                                  </span>
                                ) : null}
                                {chosen ? (
                                  <span className="sr-only">
                                    {t('assess.detail.selectedAnswer')}
                                  </span>
                                ) : null}
                              </span>
                            </li>
                          )
                        })}
                      </ul>
                    </li>
                  ))}
                </ol>
              </section>

              <section aria-label={t('assess.detail.trailAria')} className="grid gap-2">
                <h3 className="flex items-center gap-2 font-medium text-ink">
                  <History aria-hidden className="size-4" /> {t('assess.detail.trail')}
                </h3>
                {d.grants.length === 0 && d.trail.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t('assess.detail.nothing')}</p>
                ) : (
                  <ul className="grid gap-2 text-sm">
                    {d.trail.map((entry) => (
                      <li key={entry.id} className="rounded-lg border p-3">
                        <p className="font-medium text-ink">{actionLabel(entry.action)}</p>
                        <p className="text-xs text-muted-foreground">
                          {tr(entry.actor, lang)} · {instant(entry.at)}
                        </p>
                        {entry.reason ? (
                          <p className="mt-1">
                            {t('assess.detail.reason', { reason: tr(entry.reason, lang) })}
                          </p>
                        ) : null}
                      </li>
                    ))}
                    {d.grants.map((g) => (
                      <li
                        key={g.id}
                        className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground"
                      >
                        {t('assess.detail.grantBy', {
                          by: tr(g.grantedBy, lang),
                          at: instant(g.grantedAt),
                          state: g.used ? t('assess.detail.used') : t('assess.detail.notUsed'),
                        })}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          ) : null}
        </div>
        <ReasonDialog
          open={granting}
          onOpenChange={setGranting}
          title={t('assess.detail.dialogTitle')}
          description={t('assess.detail.dialogDescription')}
          confirmLabel={t('assess.detail.dialogConfirm')}
          pending={grant.isPending}
          onConfirm={confirmGrant}
        />
      </SheetContent>
    </Sheet>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium text-ink">{value}</dd>
    </div>
  )
}
