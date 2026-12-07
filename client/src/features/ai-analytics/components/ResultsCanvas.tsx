import type { AnalyticsAnswer } from '@shared/schemas/admin-ai'
import { useNavigate } from '@tanstack/react-router'
import { ArrowUpRight, BookOpen, CalendarClock, Clock, Filter, Users } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { count } from '@/features/admin-dashboard/utils/format'
import { qatarDateTime } from '@/lib/format/qatar-time'
import { AnswerChart } from './AnswerChart'
import { AnswerTable } from './AnswerTable'
import { PromptGrid } from './PromptGrid'

/** Results canvas: the selected answer's chart, table and every brief §13 disclosure. */
export function ResultsCanvas({
  answer,
  prompts,
  onAsk,
  pending,
}: {
  answer: AnalyticsAnswer | null
  prompts: string[]
  onAsk: (prompt: string) => void
  pending: boolean
}) {
  const { t, i18n } = useTranslation('analytics')
  const reduce = useReducedMotion()
  const navigate = useNavigate()
  const arabic = i18n.language === 'ar'

  return (
    <section
      aria-label={t('canvas.region')}
      className="flex min-h-0 flex-col rounded-xl border bg-card shadow-[var(--qt-shadow-sm)]"
    >
      <AnimatePresence mode="wait">
        {answer ? (
          <motion.div
            key={answer.id}
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-6 p-7"
          >
            <header className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-muted-foreground">
                  {arabic ? `«${answer.question}»` : `"${answer.question}"`}
                </p>
                <h2 className="mt-1 font-display text-2xl font-normal text-ink">{answer.title}</h2>
              </div>
              {answer.records ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    navigate({
                      to: '/admin/reports/$report',
                      params: { report: answer.records?.report ?? 'learners' },
                      search: answer.records?.search ?? {},
                    } as never)
                  }
                >
                  {t('canvas.viewRecords')}{' '}
                  <ArrowUpRight className="rtl:-scale-x-100" aria-hidden />
                </Button>
              ) : null}
            </header>

            <p className="max-w-[68ch] leading-relaxed text-ink">{answer.prose}</p>

            {answer.chart ? (
              <motion.div
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.25, duration: 0.4 }}
                className="rounded-xl border bg-white p-4"
              >
                <AnswerChart chart={answer.chart} />
              </motion.div>
            ) : null}

            {answer.table ? (
              <AnswerTable
                table={answer.table}
                caption={t('canvas.tableCaption', { title: answer.title })}
              />
            ) : null}

            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border text-sm">
              <Meta icon={Filter} term={t('canvas.filters')}>
                {answer.filters.length
                  ? answer.filters.map((f) => `${f.label}: ${f.value}`).join(' · ')
                  : t('canvas.noFilters')}
              </Meta>
              <Meta icon={Users} term={t('canvas.sampleSize')}>
                {answer.sampleSize
                  ? t('canvas.sampleValue', {
                      value: count(answer.sampleSize.value),
                      label: arabic
                        ? answer.sampleSize.label
                        : answer.sampleSize.label.toLowerCase(),
                    })
                  : t('canvas.notApplicable')}
              </Meta>
              <Meta icon={BookOpen} term={t('canvas.definition')}>
                {answer.definition ?? t('canvas.notApplicable')}
              </Meta>
              <Meta icon={CalendarClock} term={t('canvas.period')}>
                {answer.period ?? t('canvas.notApplicable')}
              </Meta>
              <Meta icon={Clock} term={t('canvas.generated')} wide>
                {t('canvas.generatedNote', {
                  time: qatarDateTime(answer.generatedAt, { year: false }),
                })}
              </Meta>
            </dl>
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col gap-6 p-7"
          >
            <div>
              <h2 className="font-display text-2xl font-normal text-ink">
                {t('canvas.emptyTitle')}
              </h2>
              <p className="mt-1 max-w-[60ch] text-sm text-muted-foreground">
                {t('canvas.emptyBody')}
              </p>
            </div>
            <PromptGrid prompts={prompts} onAsk={onAsk} disabled={pending} />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

function Meta({
  icon: Icon,
  term,
  children,
  wide,
}: {
  icon: typeof Filter
  term: string
  children: React.ReactNode
  wide?: boolean
}) {
  return (
    <div className={wide ? 'col-span-2 bg-white p-4' : 'bg-white p-4'}>
      <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Icon className="size-3.5 text-teal" aria-hidden />
        {term}
      </dt>
      <dd className="mt-1.5 leading-relaxed text-ink">{children}</dd>
    </div>
  )
}
