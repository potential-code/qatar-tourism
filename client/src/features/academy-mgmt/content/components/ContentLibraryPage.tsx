import type { ContentLanguage } from '@shared/constants'
import { useQuery } from '@tanstack/react-query'
import { Eye, FlaskConical } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { IllustrativeNote } from '@/components/layout'
import { SimulatedTag } from '@/components/layout/SimulatedTag'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { tr } from '@/i18n/localised'
import type { LibraryItem } from '@/services/content-library.service'
import { ManagePage } from '../../hub/components/ManagePage'
import { Panel } from '../../hub/components/Panel'
import { CardsSkeleton, ErrorPanel } from '../../hub/components/QueryStates'
import { qDate } from '../../hub/utils/format'
import { contentLibraryQuery } from '../queries/content.queries'
import { ArticulateRow } from './ArticulateRow'
import { PackagePreviewDialog, type PreviewTab } from './PackagePreviewDialog'

type Variant = LibraryItem['variants'][number]
type Open = { item: LibraryItem; language: ContentLanguage; tab: PreviewTab }

const FORMAT: Record<string, string> = { scorm_2004: 'SCORM 2004', xapi: 'xAPI' }

function VariantRow({
  item,
  variant,
  onOpen,
}: {
  item: LibraryItem
  variant: Variant
  onOpen: (open: Open) => void
}) {
  const { t, i18n } = useTranslation('integrations')
  const arabicUi = i18n.language === 'ar'
  const languageName = arabicUi
    ? t(`content.languageName.${variant.language}`)
    : variant.languageName
  const nativeName = variant.language === 'ar' ? 'العربية' : 'English'
  const title = tr(item.title, i18n.language)
  return (
    <TableRow>
      <TableCell className="font-medium text-ink">
        {languageName}
        {arabicUi && languageName === nativeName ? null : (
          <span lang={variant.language} className="ms-2 text-muted-foreground">
            {nativeName}
          </span>
        )}
      </TableCell>
      <TableCell className="font-mono text-xs" dir="ltr">
        {variant.packageId}
      </TableCell>
      <TableCell>{FORMAT[item.type] ?? item.type}</TableCell>
      <TableCell>{variant.version}</TableCell>
      <TableCell>
        {variant.accessGroup ? <span dir="ltr">{variant.accessGroup}</span> : t('content.notSet')}
      </TableCell>
      <TableCell className="whitespace-nowrap">{qDate(variant.publishedAt)}</TableCell>
      <TableCell>
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onOpen({ item, language: variant.language, tab: 'details' })}
            aria-label={t('content.previewAria', { title, language: languageName })}
          >
            <Eye aria-hidden /> {t('content.preview')}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onOpen({ item, language: variant.language, tab: 'tracking' })}
            aria-label={t('content.trackingAria', { title, language: languageName })}
          >
            <FlaskConical aria-hidden /> {t('content.trackingTest')}
          </Button>
        </div>
      </TableCell>
    </TableRow>
  )
}

function ItemPanel({ item, onOpen }: { item: LibraryItem; onOpen: (open: Open) => void }) {
  const { t, i18n } = useTranslation('integrations')
  return (
    <Panel
      title={
        <span className="inline-flex flex-wrap items-center gap-2">
          {tr(item.title, i18n.language)}
          <Badge variant="secondary">{FORMAT[item.type] ?? item.type}</Badge>
          {item.type === 'xapi' ? <SimulatedTag label={t('content.simulatedLrs')} /> : null}
        </span>
      }
      description={t('content.itemDescription', { code: item.courseCode, key: item.courseKey })}
      bodyClassName="p-0"
    >
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('content.columns.language')}</TableHead>
              <TableHead>{t('content.columns.packageId')}</TableHead>
              <TableHead>{t('content.columns.format')}</TableHead>
              <TableHead>{t('content.columns.version')}</TableHead>
              <TableHead>{t('content.columns.accessGroup')}</TableHead>
              <TableHead>{t('content.columns.published')}</TableHead>
              <TableHead className="text-end">{t('content.columns.actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {item.variants.map((variant) => (
              <VariantRow key={variant.packageId} item={item} variant={variant} onOpen={onOpen} />
            ))}
          </TableBody>
        </Table>
      </div>
    </Panel>
  )
}

/** The library itself: items with their language variants, plus the Articulate row. */
export function ContentLibraryBody() {
  const { t } = useTranslation('integrations')
  const query = useQuery(contentLibraryQuery())
  const [open, setOpen] = useState<Open | null>(null)

  return (
    <>
      <IllustrativeNote>
        <p>{t('content.illustrative')}</p>
      </IllustrativeNote>

      {query.isPending ? (
        <CardsSkeleton count={2} className="grid gap-6" />
      ) : query.isError ? (
        <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <div className="grid gap-6">
          {query.data.items.map((item) => (
            <ItemPanel key={item.courseKey} item={item} onOpen={setOpen} />
          ))}
          <ArticulateRow />
        </div>
      )}

      {open ? (
        <PackagePreviewDialog
          item={open.item}
          initialLanguage={open.language}
          initialTab={open.tab}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </>
  )
}

/** Content Library (SPEC §3): bilingual SCORM and xAPI packages with previews and tracking tests. */
export function ContentLibraryPage() {
  const { t } = useTranslation('integrations')
  return (
    <ManagePage title={t('content.page.title')} description={t('content.page.description')}>
      <ContentLibraryBody />
    </ManagePage>
  )
}
