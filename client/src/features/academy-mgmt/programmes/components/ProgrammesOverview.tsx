import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { DemoBadge } from '@/components/layout/DemoBadge'
import { PageHeader } from '@/components/layout/PageHeader'
import { Stagger, StaggerItem } from '@/components/motion'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { tr } from '@/i18n/localised'
import { useLocale } from '@/lib/format/useLocale'
import { programmesListQuery } from '../queries/programmes.queries'
import { ProgrammeCard } from './ProgrammeCard'
import { ProgrammeEditorSheet } from './ProgrammeEditorSheet'

/** Programme management (brief §14): A, B and C with status, structure and certification. */
export function ProgrammesOverview() {
  const { t, i18n } = useTranslation('mgmt', { keyPrefix: 'programmes' })
  const { t: tc } = useTranslation('common')
  const locale = useLocale()
  const query = useQuery(programmesListQuery())
  const [openId, setOpenId] = useState<string | null>(null)
  const open = query.data?.find((p) => p.id === openId) ?? null
  const totals = query.data?.reduce(
    (acc, p) => ({
      enrolments: acc.enrolments + p.enrolments,
      certificates: acc.certificates + p.certificates,
    }),
    { enrolments: 0, certificates: 0 },
  )

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={t('title')}
        description={t('description')}
        breadcrumbs={[{ label: t('crumbAcademy'), to: '/admin/manage' }, { label: t('title') }]}
        actions={<DemoBadge compact />}
      />

      {totals ? (
        <p className="-mt-4 text-sm text-muted-foreground">
          {t('totals', {
            enrolments: totals.enrolments.toLocaleString(locale),
            programmes: query.data?.length ?? 0,
            certificates: totals.certificates.toLocaleString(locale),
          })}
        </p>
      ) : null}

      {query.isLoading ? (
        <div className="grid gap-6 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-[440px] rounded-xl" />
          ))}
        </div>
      ) : query.isError ? (
        <EmptyState
          variant="destructive"
          title={t('loadFailed')}
          description={tr(query.error.message, i18n.language)}
          action={<Button onClick={() => query.refetch()}>{tc('actions.retry')}</Button>}
        />
      ) : query.data?.length ? (
        <Stagger className="grid gap-6 lg:grid-cols-3">
          {query.data.map((programme) => (
            <StaggerItem key={programme.id} className="h-full">
              <ProgrammeCard programme={programme} onOpen={() => setOpenId(programme.id)} />
            </StaggerItem>
          ))}
        </Stagger>
      ) : (
        <EmptyState title={t('emptyTitle')} description={t('emptyBody')} />
      )}

      <ProgrammeEditorSheet programme={open} onOpenChange={(v) => !v && setOpenId(null)} />
    </div>
  )
}
