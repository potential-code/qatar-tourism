import { AlertCircle, Save, Send } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { DemoFillButton } from '@/components/DemoFillButton'
import { SimulatedTag } from '@/components/layout/SimulatedTag'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { tr } from '@/i18n/localised'
import { qatarDateTime } from '@/lib/format/qatar-time'
import { useMarkingFields } from '../hooks/useMarkingFields'
import { useFinalise, useSaveDraft } from '../queries/marking.queries'
import type { MarkingDetail } from '../types'
import { sampleMarking } from '../utils/sample-answers'
import { ActionDialog } from './ActionDialog'
import { DecisionPicker } from './DecisionPicker'
import { RubricScorer } from './RubricScorer'
import { TotalReadout } from './TotalReadout'

/** Rubric marking with a draft and a final step (brief §10). */
export function MarkingForm({ detail }: { detail: MarkingDetail }) {
  const { t, i18n } = useTranslation('review')
  const { assignment, draft, learner } = detail
  const fields = useMarkingFields(assignment.rubric, draft ?? {})
  const saveDraft = useSaveDraft(detail.id)
  const finalise = useFinalise(detail.id)
  const [confirming, setConfirming] = useState(false)
  const firstName = tr(learner.displayName, i18n.language).split(' ')[0] || learner.learnerCode

  const feedbackOk = fields.feedback.trim().length >= 10
  const decisionOk =
    fields.decision === 'returned' ||
    (fields.decision === 'approved' && fields.total >= assignment.passPercent)
  const canFinalise = feedbackOk && decisionOk && !finalise.isPending

  const onDraft = () =>
    saveDraft.mutate(
      {
        breakdown: fields.breakdown,
        feedback: fields.feedback,
        decision: fields.decision ?? undefined,
      },
      {
        onSuccess: () =>
          toast.success(t('form.toast.draftSaved'), {
            description: t('form.toast.draftSavedBody'),
          }),
      },
    )

  const onFinalise = () => {
    if (!fields.decision) return
    finalise.mutate(
      { breakdown: fields.breakdown, feedback: fields.feedback.trim(), decision: fields.decision },
      {
        onSuccess: (result) => {
          setConfirming(false)
          toast.success(
            result.status === 'approved' ? t('form.toast.approved') : t('form.toast.returned'),
            {
              description: t('form.toast.finalisedBody', { name: firstName }),
            },
          )
        },
        onError: () => setConfirming(false),
      },
    )
  }

  const error = saveDraft.error ?? finalise.error
  const fillSample = () => {
    const sample = sampleMarking(assignment.rubric)
    for (const [key, value] of Object.entries(sample.breakdown)) fields.setPart(key, value)
    fields.setFeedback(sample.feedback)
    fields.setDecision(sample.decision)
  }
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        setConfirming(true)
      }}
      className="grid gap-5 rounded-xl border bg-card p-5 shadow-xs"
    >
      <div className="grid gap-1">
        <h2 className="font-display text-2xl font-light text-ink">
          {t('form.heading', { version: detail.current?.version })}
        </h2>
        {draft ? (
          <p className="text-xs text-muted-foreground">
            {t('form.draftSavedAt', { date: qatarDateTime(draft.savedAt) })}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">{t('form.draftHint')}</p>
        )}
      </div>
      <DemoFillButton onFill={fillSample} disabled={finalise.isPending} />
      <TotalReadout total={fields.total} passPercent={assignment.passPercent} />
      <RubricScorer
        rubric={assignment.rubric}
        breakdown={fields.breakdown}
        onChange={fields.setPart}
      />
      <div className="grid gap-2">
        <Label htmlFor="marking-feedback">{t('form.feedbackLabel')}</Label>
        <Textarea
          id="marking-feedback"
          value={fields.feedback}
          onChange={(event) => fields.setFeedback(event.target.value)}
          rows={5}
          maxLength={2000}
          placeholder={t('form.feedbackPlaceholder')}
          aria-invalid={fields.feedback.length > 0 && !feedbackOk}
          aria-describedby="marking-feedback-hint"
        />
        <p id="marking-feedback-hint" className="text-xs text-muted-foreground">
          {t('form.feedbackHint')}
        </p>
      </div>
      <DecisionPicker
        value={fields.decision}
        onChange={fields.setDecision}
        total={fields.total}
        passPercent={assignment.passPercent}
      />
      {error ? (
        <Alert variant="destructive">
          <AlertCircle aria-hidden />
          <AlertTitle>{t('form.notSaved')}</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <Button type="button" variant="outline" onClick={onDraft} disabled={saveDraft.isPending}>
          <Save aria-hidden /> {saveDraft.isPending ? t('common.saving') : t('form.saveDraft')}
        </Button>
        <Button type="submit" disabled={!canFinalise}>
          <Send aria-hidden className="rtl:-scale-x-100" /> {t('form.finalise')}
        </Button>
      </div>
      <SimulatedTag label={t('form.simulatedEmail')} className="justify-self-start" />
      <ActionDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={
          fields.decision === 'approved'
            ? t('form.confirmApproveTitle', { total: fields.total })
            : t('form.confirmReturnTitle', { name: firstName })
        }
        description={t('form.confirmDescription', { name: firstName })}
        confirmLabel={
          fields.decision === 'approved' ? t('form.confirmApprove') : t('form.confirmReturn')
        }
        onConfirm={onFinalise}
        pending={finalise.isPending}
      />
    </form>
  )
}
