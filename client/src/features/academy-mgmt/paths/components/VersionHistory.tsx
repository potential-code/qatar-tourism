import { History } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { tr } from '@/i18n/localised'
import { qatarDateTime } from '@/lib/format/qatar-time'
import { cn } from '@/lib/utils'
import type { PathVersion } from '../types'

/**
 * Every version with the enrolments that are on it (brief §14: existing learners retain their
 * assigned version; completion records stay with the version they were earned on).
 */
export function VersionHistory({ versions }: { versions: PathVersion[] }) {
  const { t, i18n } = useTranslation('integrations')
  return (
    <ol className="grid gap-3" aria-label={t('paths.versions.aria')}>
      {versions.map((v) => (
        <li
          key={v.id}
          className={cn(
            'grid gap-2 rounded-xl border p-4',
            v.isCurrent ? 'border-teal/40 bg-teal-mist/40' : 'bg-card',
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 font-display text-lg text-ink">
              <History aria-hidden className="size-4 text-teal" />{' '}
              {t('paths.common.versionN', { version: v.version })}
            </p>
            <Badge
              variant="outline"
              className={cn(
                v.status === 'published' && 'border-teal/30 text-teal-deep',
                v.status === 'draft' && 'border-maroon/30 bg-maroon-mist text-maroon-deep',
              )}
            >
              {v.isCurrent
                ? t('paths.versions.currentPublished')
                : v.status === 'draft'
                  ? t('paths.common.draft')
                  : t('paths.common.archived')}
            </Badge>
          </div>
          {v.changeNote ? (
            <p className="text-sm text-ink/80">{tr(v.changeNote, i18n.language)}</p>
          ) : null}
          <p className="text-xs text-muted-foreground">
            {v.publishedAt
              ? v.publishedBy
                ? t('paths.versions.publishedBy', {
                    date: qatarDateTime(v.publishedAt),
                    name: tr(v.publishedBy, i18n.language),
                  })
                : t('paths.versions.published', { date: qatarDateTime(v.publishedAt) })
              : t('paths.versions.lastEdited', { date: qatarDateTime(v.updatedAt) })}
            {t('paths.versions.itemCount', { count: v.items.length })}
          </p>
          <dl className="grid grid-cols-4 gap-2 border-t pt-2 text-center">
            {(
              [
                [t('paths.versions.onVersion'), v.enrolments.total],
                [t('paths.common.notStarted'), v.enrolments.notStarted],
                [
                  t('paths.common.inProgress'),
                  v.enrolments.inProgress + v.enrolments.awaitingReview,
                ],
                [t('paths.common.completed'), v.enrolments.completed],
              ] as const
            ).map(([label, value]) => (
              <div key={label}>
                <dt className="text-[10px] text-muted-foreground">{label}</dt>
                <dd className="font-display text-lg tabular-nums text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ol>
  )
}
