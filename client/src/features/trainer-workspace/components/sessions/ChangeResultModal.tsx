import { cancellationModalCopy, rescheduleModalCopy } from '@shared/content/notifications'
import { Link } from '@tanstack/react-router'
import { CheckCircle2, Mail } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { SimulatedTag } from '@/components/layout/SimulatedTag'
import { spring } from '@/components/motion/variants'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { tr } from '@/i18n/localised'
import { qatarRange } from '@/lib/format/qatar-time'

export type ChangeResult = {
  kind: 'reschedule' | 'cancel'
  sessionId: string
  eventId: string
  affected: number
  waitlistNotified: number
  replayed: boolean
  conflicts?: string[]
  alternatives?: {
    id: string
    title: string
    startsAt: string
    endsAt: string
    seatsRemaining: number
  }[]
}

/** The brief §11 demo modal, verbatim, with View affected learners and View notification log. */
export function ChangeResultModal({
  result,
  onClose,
}: {
  result: ChangeResult | null
  onClose: () => void
}) {
  const reduce = useReducedMotion()
  const { t, i18n } = useTranslation('trainer')
  const lang = i18n.language
  if (!result) return null
  const copy =
    result.kind === 'reschedule'
      ? rescheduleModalCopy(result.affected)
      : cancellationModalCopy(result.affected)
  const [headline, ...rest] = copy.split('. ')
  // English is the brief §11 copy verbatim; Arabic has its own keys with the same meaning.
  const title =
    lang === 'ar'
      ? t(
          result.kind === 'reschedule'
            ? 'sessions.result.rescheduledTitle'
            : 'sessions.result.cancelledTitle',
        )
      : `${headline}.`
  const body =
    lang === 'ar' ? t('sessions.result.body', { count: result.affected }) : rest.join('. ')

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader className="items-center gap-3 text-center">
          <motion.span
            initial={reduce ? false : { scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={spring}
            className="flex size-14 items-center justify-center rounded-full bg-teal-mist text-teal"
          >
            <CheckCircle2 aria-hidden className="size-7" />
          </motion.span>
          <DialogTitle className="font-display text-2xl font-normal">{title}</DialogTitle>
          <DialogDescription className="text-ink-soft">{body}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2 rounded-xl bg-sand p-4 text-sm text-ink-soft">
          <p className="flex items-center gap-2">
            <Mail aria-hidden className="size-4 text-teal" />{' '}
            {t('sessions.result.event', { eventId: result.eventId })}
            <SimulatedTag label={t('sessions.result.demoEmail')} />
          </p>
          {result.waitlistNotified > 0 ? (
            <p>{t('sessions.result.waitlist', { count: result.waitlistNotified })}</p>
          ) : null}
          {result.replayed ? <p>{t('sessions.result.replayed')}</p> : null}
          {result.conflicts && result.conflicts.length > 0 ? (
            <p>{t('sessions.result.conflicts', { names: result.conflicts.join(', ') })}</p>
          ) : null}
          {result.alternatives ? (
            result.alternatives.length > 0 ? (
              <div>
                <p className="font-medium text-ink">{t('sessions.result.alternatives')}</p>
                <ul className="mt-1 list-disc ps-5">
                  {result.alternatives.map((a) => (
                    <li key={a.id}>
                      {t('sessions.result.alternative', {
                        title: tr(a.title, lang),
                        range: qatarRange(a.startsAt, a.endsAt),
                        count: a.seatsRemaining,
                      })}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p>{t('sessions.result.noAlternatives')}</p>
            )
          ) : null}
        </div>
        <DialogFooter className="gap-2 sm:justify-center">
          <Button asChild variant="outline">
            <Link
              to="/trainer/attendance/$sessionId"
              params={{ sessionId: result.sessionId }}
              onClick={onClose}
            >
              {t('sessions.result.viewAffected')}
            </Link>
          </Button>
          <Button asChild>
            <Link
              to="/trainer/sessions/notification-log"
              search={{ eventId: result.eventId }}
              onClick={onClose}
            >
              {t('sessions.result.viewLog')}
            </Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
