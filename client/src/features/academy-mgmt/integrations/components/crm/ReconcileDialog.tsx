import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { tr } from '@/i18n/localised'
import type { CrmEventView } from '@/services/crm/views'
import { type ReconcileChoice, reconcileCrmEvent } from '@/services/crm-mapping.service'
import { Field } from '../../../hub/components/Field'
import { OptionSelect } from '../../../hub/components/OptionSelect'
import { useIntegrationMutation } from '../../queries/integrations.queries'

/** Reconcile a conflict: keep the newer LMS value or deliberately apply the CRM value. */
export function ReconcileDialog({
  event,
  onClose,
}: {
  event: CrmEventView | null
  onClose: () => void
}) {
  const { t, i18n } = useTranslation(['integrations', 'common'])
  const CHOICES = [
    { value: 'keep_lms', label: t('crm.reconcile.keepLms') },
    { value: 'apply_crm', label: t('crm.reconcile.applyCrm') },
  ]
  const [choice, setChoice] = useState<ReconcileChoice>('keep_lms')
  const [reason, setReason] = useState('')
  const [touched, setTouched] = useState(false)
  useEffect(() => {
    if (event) {
      setChoice('keep_lms')
      setReason('')
      setTouched(false)
    }
  }, [event])
  const mutation = useIntegrationMutation(
    () => reconcileCrmEvent(event?.eventId ?? '', choice, reason),
    t('crm.reconcile.done'),
  )
  const error = reason.trim().length < 5 ? t('crm.reconcile.reasonError') : null

  return (
    <Dialog open={event !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal">
            {t('crm.reconcile.title', { id: event?.eventId ?? '' })}
          </DialogTitle>
          <DialogDescription>{tr(event?.error, i18n.language)}</DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            setTouched(true)
            if (!error) mutation.mutate(undefined, { onSuccess: onClose })
          }}
        >
          <Field id="reconcile-choice" label={t('crm.reconcile.resolution')}>
            <OptionSelect
              id="reconcile-choice"
              value={choice}
              onChange={(v) => v && setChoice(v as ReconcileChoice)}
              options={CHOICES}
            />
          </Field>
          <Field
            id="reconcile-reason"
            label={t('crm.reconcile.reason')}
            error={touched ? error : null}
          >
            <Textarea
              id="reconcile-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              aria-invalid={touched && Boolean(error)}
            />
          </Field>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              {t('common:actions.cancel')}
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? t('crm.reconcile.saving') : t('crm.reconcile.submit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
