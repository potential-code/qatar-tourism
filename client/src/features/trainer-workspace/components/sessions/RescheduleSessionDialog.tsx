import { AlertTriangle, CalendarClock } from 'lucide-react'
import { useMemo, useState } from 'react'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { SessionInfo } from '@/features/sessions/types'
import { locationLabel, newActionKey } from '@/features/sessions/utils/session-labels'
import { tr } from '@/i18n/localised'
import { ApiError } from '@/lib/api-error'
import { qatarDateKey, qatarRange, qatarTime, qatarToIso } from '@/lib/format/qatar-time'
import { useRescheduleSession } from '../../queries/trainer.queries'
import { AffectedSummary } from './AffectedSummary'
import type { ChangeResult } from './ChangeResultModal'

/**
 * Reschedule (brief §10): new date and time plus a reason, with a venue or meeting-room change
 * highlighted. The idempotency key is fixed while the dialog is open, so pressing Confirm again
 * after a network error can never notify learners twice.
 */
export function RescheduleSessionDialog({
  session,
  open,
  onOpenChange,
  onDone,
}: {
  session: SessionInfo
  open: boolean
  onOpenChange: (open: boolean) => void
  onDone: (result: ChangeResult) => void
}) {
  const reschedule = useRescheduleSession()
  const { t, i18n } = useTranslation('trainer')
  const lang = i18n.language
  const inPerson = session.format === 'in_person'
  const [date, setDate] = useState(qatarDateKey(session.startsAt))
  const [start, setStart] = useState(qatarTime(session.startsAt))
  const [end, setEnd] = useState(qatarTime(session.endsAt))
  const [reason, setReason] = useState('')
  const original = inPerson ? locationLabel(session) : (session.meetingRef ?? '')
  // The stored value is English; Arabic mode shows its translation and maps it back on save.
  const shown = tr(original, lang)
  const [place, setPlace] = useState(shown)
  const [error, setError] = useState<string | null>(null)
  const [key, setKey] = useState(newActionKey)

  const proposed = useMemo(() => {
    try {
      const s = qatarToIso(date, start)
      const e = qatarToIso(date, end)
      return new Date(e) > new Date(s) ? { startsAt: s, endsAt: e } : null
    } catch {
      return null
    }
  }, [date, start, end])
  const unchanged = proposed?.startsAt === session.startsAt && proposed?.endsAt === session.endsAt
  const placeChanged = place.trim() !== shown
  /** The value to save: the original English when the shown translation was left unchanged. */
  const placeValue = placeChanged ? place.trim() : original

  function close(next: boolean) {
    if (!next) {
      setReason('')
      setError(null)
      setKey(newActionKey())
    }
    onOpenChange(next)
  }

  async function confirm() {
    setError(null)
    if (!proposed) return setError(t('sessions.reschedule.errEndAfterStart'))
    if (unchanged) return setError(t('sessions.reschedule.errNewTime'))
    if (reason.trim().length < 5) return setError(t('sessions.reschedule.errReason'))
    try {
      const result = await reschedule.mutateAsync({
        id: session.id,
        ...proposed,
        reason: reason.trim(),
        ...(inPerson ? { venue: placeValue || null } : { meetingRef: placeValue || null }),
        idempotencyKey: key,
      })
      close(false)
      onDone({ kind: 'reschedule', sessionId: session.id, ...result })
    } catch (err) {
      setError(
        err instanceof ApiError ? tr(err.message, lang) : t('sessions.reschedule.errConnection'),
      )
    }
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader className="text-start">
          <DialogTitle className="font-display text-2xl font-normal">
            {t('sessions.reschedule.title')}
          </DialogTitle>
          <DialogDescription>
            {t('sessions.reschedule.currently', {
              range: qatarRange(session.startsAt, session.endsAt),
            })}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="grid gap-2 sm:col-span-3">
            <Label htmlFor="rs-date">{t('sessions.reschedule.newDate')}</Label>
            <Input
              id="rs-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="rs-start">{t('sessions.reschedule.startTime')}</Label>
            <Input
              id="rs-start"
              type="time"
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="rs-end">{t('sessions.reschedule.endTime')}</Label>
            <Input id="rs-end" type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="rs-tz">{t('sessions.reschedule.timezone')}</Label>
            <Input id="rs-tz" value="Asia/Qatar" readOnly aria-readonly />
          </div>
          <div className="grid gap-2 sm:col-span-3">
            <Label htmlFor="rs-place">
              {inPerson ? t('sessions.reschedule.venueRoom') : t('sessions.reschedule.meetingRef')}
            </Label>
            <Input id="rs-place" value={place} onChange={(e) => setPlace(e.target.value)} />
            {placeChanged ? (
              <p className="flex items-center gap-1.5 rounded-lg bg-warning/10 px-3 py-2 text-sm text-warning">
                <AlertTriangle aria-hidden className="size-4" />
                {inPerson
                  ? t('sessions.reschedule.venueChangeNote')
                  : t('sessions.reschedule.roomChangeNote')}
              </p>
            ) : null}
          </div>
          <div className="grid gap-2 sm:col-span-3">
            <Label htmlFor="rs-reason">{t('sessions.reschedule.reason')}</Label>
            <Textarea
              id="rs-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={300}
              placeholder={t('sessions.reschedule.reasonPlaceholder')}
            />
          </div>
        </div>
        <AffectedSummary
          sessionId={session.id}
          startsAt={proposed?.startsAt}
          endsAt={proposed?.endsAt}
        />
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={() => close(false)}>
            {t('sessions.reschedule.keep')}
          </Button>
          <Button onClick={confirm} disabled={reschedule.isPending}>
            <CalendarClock aria-hidden />
            {reschedule.isPending
              ? t('sessions.reschedule.pending')
              : t('sessions.reschedule.confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
