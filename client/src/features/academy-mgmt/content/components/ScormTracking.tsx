import { useTranslation } from 'react-i18next'
import { positionOf } from '@/services/content-library/bookmarks'
import { qDateTime } from '../../hub/utils/format'
import type { PreviewTracking } from '../hooks/usePreviewScorm'

const CMI_KEYS = ['notAttempted', 'incomplete', 'completed', 'unknown', 'passed', 'failed'] as const
const CMI_VALUES = new Set<string>(CMI_KEYS)

/**
 * The SCORM tracking test: what the package reported to the hosting runtime. Launch is the entry
 * mode (first launch or resume), then location (the bookmark), score and completion.
 */
export function ScormTracking({
  tracking,
  positions,
}: {
  tracking: PreviewTracking
  positions: number
}) {
  const { t } = useTranslation('integrations')
  const position = positionOf({ positionPrefix: 'screen' }, tracking.location)
  /** A CMI status value ("not attempted", "passed") in the active language. */
  const cmi = (value: string) => {
    const key = value === 'not attempted' ? 'notAttempted' : value
    return CMI_VALUES.has(key)
      ? t(`content.tracking.cmi.${key as (typeof CMI_KEYS)[number]}`)
      : value
  }
  const rows: [string, string][] = [
    [
      t('content.tracking.launch'),
      tracking.launches === 0
        ? t('content.tracking.notLaunched')
        : t('content.tracking.launchCount', {
            entry:
              tracking.entry === 'resume'
                ? t('content.tracking.resumed')
                : t('content.tracking.firstLaunch'),
            count: tracking.launches,
          }),
    ],
    [
      t('content.tracking.location'),
      tracking.location
        ? position
          ? t('content.tracking.positionOf', {
              location: tracking.location,
              position,
              total: positions,
            })
          : tracking.location
        : t('content.tracking.noBookmark'),
    ],
    [
      t('content.tracking.bookmarkSize'),
      tracking.suspendBytes > 0
        ? t('content.tracking.suspendChars', { count: tracking.suspendBytes })
        : t('content.tracking.empty'),
    ],
    [
      t('content.tracking.score'),
      tracking.scoreRaw !== null ? `${tracking.scoreRaw}%` : t('content.tracking.notReported'),
    ],
    [t('content.tracking.completion'), cmi(tracking.completion)],
    [t('content.tracking.success'), cmi(tracking.success)],
    [t('content.tracking.commits'), String(tracking.commits)],
    [
      t('content.tracking.lastCommit'),
      tracking.lastCommitAt ? qDateTime(tracking.lastCommitAt) : t('content.tracking.noneYet'),
    ],
  ]
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">{t('content.tracking.intro')}</p>
      <dl className="grid gap-2 rounded-lg border bg-white p-4 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-0.5 sm:grid-cols-[10rem_1fr] sm:gap-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
