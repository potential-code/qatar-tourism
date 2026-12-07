import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/layout/PageHeader'

/**
 * Page anatomy for every Academy Management screen: breadcrumbs, display title, actions. The
 * portal header already carries the "Demo data" indicator on every admin page.
 */
export function ManagePage({
  title,
  description,
  actions,
  children,
  crumbs,
  hub = false,
}: {
  /** The hub itself: no "Academy Management" parent crumb. */
  hub?: boolean
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
  /** Extra crumbs after "Academy Management" (the last one is the current page). */
  crumbs?: { label: string; to?: string }[]
}) {
  const { t } = useTranslation('mgmt')
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={title}
        description={description}
        breadcrumbs={[
          { label: t('hub.crumbs.admin'), to: '/admin' },
          ...(hub ? [] : [{ label: t('hub.crumbs.academyManagement'), to: '/admin/manage' }]),
          ...(crumbs ?? [{ label: typeof title === 'string' ? title : t('hub.crumbs.page') }]),
        ]}
        actions={actions}
      />
      {children}
    </div>
  )
}
