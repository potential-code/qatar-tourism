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
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { tr } from '@/i18n/localised'
import type { ChangeRequest } from '../queries/sessions.queries'

/** Confirms an approve or decline, with an optional note that the learner also sees. */
export function DecisionDialog({
  request,
  decision,
  pending,
  onOpenChange,
  onConfirm,
}: {
  request: ChangeRequest | null
  decision: 'approved' | 'declined'
  pending: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (note: string | undefined) => void
}) {
  const { t, i18n } = useTranslation('mgmt')
  const [note, setNote] = useState('')
  useEffect(() => {
    if (request) setNote('')
  }, [request])
  const approve = decision === 'approved'
  const names = {
    name: tr(request?.learner.name, i18n.language),
    title: tr(request?.session.title, i18n.language),
  }
  return (
    <Dialog open={Boolean(request)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {approve ? t('sessions.decision.approveTitle') : t('sessions.decision.declineTitle')}
          </DialogTitle>
          <DialogDescription>
            {approve
              ? t('sessions.decision.approveBody', names)
              : t('sessions.decision.declineBody', names)}{' '}
            {t('sessions.decision.notify')}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label htmlFor="decision-note">{t('sessions.decision.noteLabel')}</Label>
          <Textarea
            id="decision-note"
            value={note}
            maxLength={300}
            onChange={(event) => setNote(event.target.value)}
          />
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {t('sessions.decision.cancel')}
          </Button>
          <Button disabled={pending} onClick={() => onConfirm(note.trim() || undefined)}>
            {approve ? t('sessions.decision.approveButton') : t('sessions.decision.declineButton')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
