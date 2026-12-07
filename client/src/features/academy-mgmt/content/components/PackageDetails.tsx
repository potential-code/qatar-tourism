import { useTranslation } from 'react-i18next'
import { DemoSettingsNote } from '@/components/layout'
import { type CourseKey, ITEM_SPECS } from '@/services/content-library/registry'
import type { LibraryItem } from '@/services/content-library.service'
import { qDate } from '../../hub/utils/format'

type Variant = LibraryItem['variants'][number]

/** Package metadata for one language variant: ids, version, format and bookmark layout. */
export function PackageDetails({ item, variant }: { item: LibraryItem; variant: Variant }) {
  const { t, i18n } = useTranslation('integrations')
  const spec = ITEM_SPECS[item.courseKey as CourseKey]
  const languageName =
    i18n.language === 'ar' ? t(`content.languageName.${variant.language}`) : variant.languageName
  // [label, value, value is a code or URL that stays left-to-right]
  const rows: [string, string, boolean][] = [
    [t('content.details.packageId'), variant.packageId, true],
    [t('content.details.courseIdentity'), item.courseKey, true],
    [
      t('content.details.language'),
      `${languageName} (${variant.language}, ${variant.language === 'ar' ? t('content.details.rtl') : t('content.details.ltr')})`,
      false,
    ],
    [t('content.details.format'), item.formatLabel, false],
    [t('content.details.version'), variant.version, false],
    [
      t('content.details.accessGroup'),
      variant.accessGroup ?? t('content.notSet'),
      Boolean(variant.accessGroup),
    ],
    [t('content.details.published'), qDate(variant.publishedAt), false],
    [
      t('content.details.launchUrl'),
      variant.launchUrl ?? t('content.details.none'),
      Boolean(variant.launchUrl),
    ],
    [
      t('content.details.bookmarkLayout'),
      spec
        ? t('content.details.positions', { schema: spec.bookmarkSchema, count: spec.positions })
        : t('content.details.unknown'),
      false,
    ],
  ]
  return (
    <div className="flex flex-col gap-3">
      <dl className="grid gap-2 rounded-lg border bg-white p-4 text-sm">
        {rows.map(([label, value, code]) => (
          <div key={label} className="grid gap-0.5 sm:grid-cols-[10rem_1fr] sm:gap-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium break-all text-ink">
              {code ? <span dir="ltr">{value}</span> : value}
            </dd>
          </div>
        ))}
        {spec?.passMark ? (
          <div className="grid gap-0.5 sm:grid-cols-[10rem_1fr] sm:gap-3">
            <dt className="text-muted-foreground">{t('content.details.passMark')}</dt>
            <dd className="grid gap-1 font-medium text-ink">
              {t('content.details.passMarkValue', { percent: spec.passMark })}
              <DemoSettingsNote className="w-fit" />
            </dd>
          </div>
        ) : null}
      </dl>
    </div>
  )
}
