import type { TFunction } from 'i18next'
import { History } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SUBMISSION_STATUS, type SubmissionStatus } from '@/features/assignments/utils/status'
import { tr } from '@/i18n/localised'
import { qatarDateTime } from '@/lib/format/qatar-time'
import type { MarkerVersion } from '../types'

type Summary = { status?: string; score?: number } | null

function describe(value: unknown, t: TFunction<'review'>) {
  const v = value as Summary
  if (!v) return ''
  const status =
    v.status && SUBMISSION_STATUS[v.status as SubmissionStatus]
      ? t(`status.${v.status as SubmissionStatus}`)
      : null
  return [
    v.score !== undefined ? t('common.outOf100', { score: v.score }) : null,
    status?.toLowerCase() ?? null,
  ]
    .filter(Boolean)
    .join(', ')
}

/** Corrections after finalisation, with who, when, what and why (brief §11). */
export function MarkingAuditTrail({ versions }: { versions: MarkerVersion[] }) {
  const { t, i18n } = useTranslation('review')
  const entries = versions.flatMap((v) => v.corrections.map((c) => ({ ...c, version: v.version })))
  if (entries.length === 0) return null
  return (
    <section
      aria-labelledby="audit-heading"
      className="grid gap-3 rounded-xl border bg-card p-5 shadow-xs"
    >
      <h2
        id="audit-heading"
        className="flex items-center gap-2 font-display text-xl font-light text-ink"
      >
        <History aria-hidden className="size-4 text-teal" /> {t('audit.heading')}
      </h2>
      <ol className="grid gap-3">
        {entries.map((entry) => (
          <li
            key={`${entry.version}-${entry.at}`}
            className="grid gap-1 rounded-lg bg-sand-deep/50 p-3 text-sm"
          >
            <p className="text-ink">
              {t('audit.change', {
                version: entry.version,
                before: describe(entry.before, t),
                after: describe(entry.after, t),
              })}
            </p>
            <p className="text-muted-foreground">
              {t('audit.reason', { reason: tr(entry.reason, i18n.language) })}
            </p>
            <p className="text-xs text-muted-foreground">
              {t('common.byline', {
                name: tr(entry.by, i18n.language) ?? t('common.marker'),
                date: qatarDateTime(entry.at),
              })}
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}
