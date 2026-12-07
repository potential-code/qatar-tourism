import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Skeleton } from '@/components/ui/skeleton'
import { summaryQuery } from '@/features/academy-mgmt/integrations/queries/integrations.queries'
import { tr } from '@/i18n/localised'
import { PanelCard } from '../PanelCard'

/** A short "Secure access and integrations" summary linking to Integrations and Security. */
export function SecureAccessSummary() {
  const { t, i18n } = useTranslation('admin')
  const query = useQuery(summaryQuery())
  const s = query.data
  return (
    <PanelCard
      title={t('secure.title')}
      description={t('secure.description')}
      className="col-span-6"
    >
      {query.isPending ? (
        <Skeleton className="h-24 rounded-lg" />
      ) : query.isError || !s ? (
        <p role="alert" className="text-sm text-destructive">
          {t('secure.error')}
        </p>
      ) : (
        <div className="grid gap-4">
          <ul className="grid gap-1.5 text-sm">
            <li className="flex justify-between gap-3">
              <span className="text-muted-foreground">{t('secure.sso')}</span>
              <span className="font-medium text-ink">{tr(s.sso, i18n.language)}</span>
            </li>
            <li className="flex justify-between gap-3">
              <span className="text-muted-foreground">{t('secure.api')}</span>
              <span className="font-medium text-ink">{tr(s.api, i18n.language)}</span>
            </li>
            <li className="flex justify-between gap-3">
              <span className="text-muted-foreground">{t('secure.hosting')}</span>
              <span className="font-medium text-ink">{tr(s.hosting, i18n.language)}</span>
            </li>
            <li className="flex justify-between gap-3">
              <span className="text-muted-foreground">{t('secure.residency')}</span>
              <span className="font-medium text-ink">
                {t('secure.toConfirm', { value: s.residencyToConfirm })}
              </span>
            </li>
          </ul>
          <Link
            to="/admin/manage/integrations"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-deep underline underline-offset-2"
          >
            {t('secure.open')} <ArrowRight aria-hidden className="size-4 rtl:-scale-x-100" />
          </Link>
        </div>
      )}
    </PanelCard>
  )
}
