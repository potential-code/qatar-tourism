import { History } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { tr } from '@/i18n/localised'
import { qatarDateTime } from '@/lib/format/qatar-time'
import type { SessionDetailData } from '../../types'

/** The separate reschedule history (brief §10, §17): the ID stays, the times move. */
export function RescheduleHistory({
  history,
}: {
  history: SessionDetailData['rescheduleHistory']
}) {
  const { t, i18n } = useTranslation('trainer')
  const lang = i18n.language
  return (
    <section
      className="flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-xs"
      aria-labelledby="history-heading"
    >
      <h2
        id="history-heading"
        className="flex items-center gap-2 font-display text-xl font-normal text-ink"
      >
        <History aria-hidden className="size-5 text-teal" /> {t('sessions.history.title')}
      </h2>
      {history.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('sessions.history.empty')}</p>
      ) : (
        <ol className="relative flex flex-col gap-4 border-s ps-5">
          {history.map((h) => (
            <li key={h.id} className="relative text-sm">
              <span
                aria-hidden
                className="absolute -start-[25px] top-1.5 size-2.5 rounded-full bg-maroon ring-4 ring-card"
              />
              <p className="font-medium text-ink">{qatarDateTime(h.at)}</p>
              <p className="text-ink-soft">
                {t('sessions.history.fromTo', {
                  from: qatarDateTime(h.previousStartsAt),
                  to: qatarDateTime(h.newStartsAt),
                })}
              </p>
              {h.previousVenue !== h.newVenue ? (
                <p className="text-warning">
                  {t('sessions.history.locationChanged', {
                    from:
                      h.previousVenue != null
                        ? tr(h.previousVenue, lang)
                        : t('sessions.history.noneValue'),
                    to: h.newVenue != null ? tr(h.newVenue, lang) : t('sessions.history.noneValue'),
                  })}
                </p>
              ) : null}
              <p className="text-muted-foreground">
                {t('sessions.history.reason', { reason: tr(h.reason, lang) })}
              </p>
              <p className="text-muted-foreground">
                {t('sessions.history.notified', { count: h.affectedRsvps, eventId: h.eventId })}
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
