import { useQuery } from '@tanstack/react-query'
import { CalendarClock, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ApiError } from '@/lib/api-error'
import { qatarDate } from '@/lib/format/qatar-time'
import { cn } from '@/lib/utils'
import { MAX_ADVANCE_DAYS } from '@/services/clock.service'
import { clockQuery, useAdvanceClock, useResetClock } from '../queries/certificates-admin.queries'

/**
 * Demo clock (presenter control, admin only, audited): moves time forward by whole days so
 * reminders, "expiring soon" and expiry can be shown without touching the device date. Advancing
 * runs the reminder sweep. Reusable wherever a presenter needs it.
 */
export function DemoClockControl({ className }: { className?: string }) {
  const { t } = useTranslation('integrations')
  const clock = useQuery(clockQuery())
  const advance = useAdvanceClock()
  const reset = useResetClock()
  const [days, setDays] = useState('30')
  const parsed = Number(days)
  const valid = Number.isInteger(parsed) && parsed >= 1 && parsed <= MAX_ADVANCE_DAYS
  const busy = advance.isPending || reset.isPending

  const fail = (error: unknown) =>
    toast.error(error instanceof ApiError ? error.message : t('certs.clock.failed'))

  return (
    <section
      aria-label={t('certs.clock.region')}
      className={cn(
        'flex flex-wrap items-end gap-x-6 gap-y-3 rounded-xl border border-teal/20 bg-teal-mist px-4 py-3',
        className,
      )}
    >
      <div className="grid gap-0.5">
        <p className="flex items-center gap-1.5 text-xs font-medium text-teal-deep">
          <CalendarClock aria-hidden className="size-4" /> {t('certs.clock.label')}
        </p>
        <p className="font-medium text-ink" aria-live="polite">
          {clock.data ? qatarDate(clock.data.now, { month: 'long' }) : '…'}
          <span className="ms-2 text-sm font-normal text-muted-foreground">
            {clock.data
              ? clock.data.offsetDays === 0
                ? t('certs.clock.notAdvanced')
                : t('certs.clock.advancedDays', { count: clock.data.offsetDays })
              : ''}
          </span>
        </p>
      </div>
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          if (!valid) return
          advance.mutate(parsed, {
            onSuccess: ({ clock: next, sweep }) =>
              toast.success(
                t('certs.clock.advancedToast', {
                  count: parsed,
                  date: qatarDate(next.now, { month: 'long' }),
                  reminders: sweep.reminders,
                  expiries: sweep.expiries,
                }),
              ),
            onError: fail,
          })
        }}
      >
        <div className="grid gap-1">
          <Label htmlFor="clock-days" className="text-xs">
            {t('certs.clock.advanceBy')}
          </Label>
          <Input
            id="clock-days"
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_ADVANCE_DAYS}
            value={days}
            onChange={(e) => setDays(e.target.value)}
            aria-invalid={!valid}
            className="h-9 w-24 bg-white"
          />
        </div>
        <Button type="submit" size="sm" disabled={!valid || busy}>
          {advance.isPending ? t('certs.clock.advancing') : t('certs.clock.advance')}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={busy || clock.data?.offsetDays === 0}
          onClick={() =>
            reset.mutate(undefined, {
              onSuccess: () => toast.success(t('certs.clock.resetToast')),
              onError: fail,
            })
          }
        >
          <RotateCcw aria-hidden /> {t('certs.clock.reset')}
        </Button>
      </form>
      {!valid ? (
        <p role="alert" className="basis-full text-xs text-destructive">
          {t('certs.clock.invalid', { max: MAX_ADVANCE_DAYS })}
        </p>
      ) : null}
    </section>
  )
}
