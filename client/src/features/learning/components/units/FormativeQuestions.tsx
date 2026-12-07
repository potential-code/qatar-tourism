import type { ProgrammeCode } from '@shared/constants'
import { ArrowLeft, ArrowRight, CheckCircle2, CircleAlert } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { tr } from '@/i18n/localised'
import { cn } from '@/lib/utils'
import { useFormativeAnswer } from '../../queries/learning.queries'
import type { UnitContent } from '../../types'

type Question = Extract<UnitContent, { kind: 'video_questions' }>['questions'][number]

/**
 * C03's three formative questions (brief §7), one at a time: answer, check, then Next. Graded by
 * the server; retry until correct. Opens on the first question not yet answered correctly.
 */
export function FormativeQuestions({
  questions,
  programme,
}: {
  questions: readonly Question[]
  programme: ProgrammeCode
}) {
  const { t } = useTranslation('learner')
  const correct = questions.filter((q) => q.answered?.correct).length
  const firstOpen = questions.findIndex((q) => !q.answered?.correct)
  const [current, setCurrent] = useState(firstOpen === -1 ? 0 : firstOpen)
  const question = questions[current]
  if (!question) return null
  const last = current === questions.length - 1
  return (
    <section aria-labelledby="formative-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="formative-title" className="font-display text-2xl font-normal text-ink">
          {t('learning.formative.title')}
        </h2>
        <p className="text-sm text-muted-foreground">
          {t('learning.formative.summary', { correct, total: questions.length })}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <p className="text-sm font-medium text-teal-deep">
          {t('learning.formative.progress', { n: current + 1, total: questions.length })}
        </p>
        <ol className="flex gap-1.5" aria-hidden>
          {questions.map((q, i) => (
            <li
              key={q.id}
              className={cn(
                'h-1.5 w-8 rounded-full',
                q.answered?.correct ? 'bg-teal' : i === current ? 'bg-teal/50' : 'bg-teal/15',
              )}
            />
          ))}
        </ol>
      </div>
      <FormativeQuestion
        key={question.id}
        question={question}
        index={current}
        programme={programme}
        footer={(solved) => (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
            <Button
              variant="ghost"
              size="sm"
              disabled={current === 0}
              onClick={() => setCurrent((c) => c - 1)}
            >
              <ArrowLeft aria-hidden className="rtl:-scale-x-100" />
              {t('learning.formative.previous')}
            </Button>
            {last ? null : (
              <Button size="sm" disabled={!solved} onClick={() => setCurrent((c) => c + 1)}>
                {t('learning.formative.next')}
                <ArrowRight aria-hidden className="rtl:-scale-x-100" />
              </Button>
            )}
          </div>
        )}
      />
    </section>
  )
}

function FormativeQuestion({
  question,
  index,
  programme,
  footer,
}: {
  question: Question
  index: number
  programme: ProgrammeCode
  /** Previous and Next, given whether this question is answered correctly. */
  footer: (solved: boolean) => ReactNode
}) {
  const { t, i18n } = useTranslation('learner')
  const lang = i18n.language
  const [selected, setSelected] = useState<string | null>(question.answered?.option ?? null)
  const mutation = useFormativeAnswer()
  const result = mutation.data
    ? { correct: mutation.data.correct, feedback: mutation.data.feedback }
    : question.answered
  const solved = Boolean(question.answered?.correct || mutation.data?.correct)
  const name = `formative-${question.id}`

  return (
    <fieldset className="flex flex-col gap-3 rounded-xl border bg-white p-5">
      <legend className="sr-only">{t('learning.formative.question', { n: index + 1 })}</legend>
      <p className="font-medium text-ink">
        <span className="me-2 font-display text-lg text-teal">{index + 1}</span>
        {tr(question.prompt, lang)}
      </p>
      <div className="flex flex-col gap-2">
        {question.options.map((option) => (
          <label
            key={option.key}
            className={cn(
              'flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm transition-colors duration-200 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring',
              selected === option.key ? 'border-teal bg-teal-mist/60' : 'hover:bg-sand',
              solved && 'cursor-default',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.key}
              checked={selected === option.key}
              disabled={solved}
              onChange={() => setSelected(option.key)}
              className="mt-0.5 accent-[var(--qt-teal)]"
            />
            {tr(option.text, lang)}
          </label>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {solved ? null : (
          <Button
            size="sm"
            disabled={!selected || mutation.isPending}
            onClick={() =>
              selected &&
              mutation.mutate({
                programme,
                questionId: question.id,
                option: selected as 'A' | 'B' | 'C',
              })
            }
          >
            {result && !result.correct
              ? t('learning.formative.tryAgain')
              : t('learning.formative.check')}
          </Button>
        )}
        <p aria-live="polite" className="flex items-start gap-2 text-sm">
          {result ? (
            <>
              {result.correct ? (
                <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-teal" />
              ) : (
                <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-maroon" />
              )}
              <span className="text-ink">
                <span className="font-medium">
                  {result.correct
                    ? t('learning.branching.correct')
                    : t('learning.branching.notQuite')}
                </span>
                {tr(result.feedback, lang)}
              </span>
            </>
          ) : null}
        </p>
      </div>
      {footer(solved)}
    </fieldset>
  )
}
