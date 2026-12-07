import { useQuery } from '@tanstack/react-query'
import { DatabaseBackup, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { tr } from '@/i18n/localised'
import { ApiError } from '@/lib/api-error'
import { useLocale } from '@/lib/format/useLocale'
import { qDate } from '../../hub/utils/format'
import { demoMetaQuery, useResetDemo } from '../queries/demo.queries'

/** Snapshot counts shown, labelled by `mgmt:audit.reset.counts.<key>`. */
const COUNT_KEYS = [
  'learners',
  'enrolments',
  'trainers',
  'sessions',
  'rsvps',
  'certificates',
  'notifications',
  'organisations',
] as const
type CountKey = (typeof COUNT_KEYS)[number]
const isCountKey = (key: string): key is CountKey => (COUNT_KEYS as readonly string[]).includes(key)

/** Named reset restricted to the demo administrator, with confirmation (brief §17). */
export function DemoResetPanel() {
  const meta = useQuery(demoMetaQuery())
  const reset = useResetDemo()
  const [confirming, setConfirming] = useState(false)
  const { t, i18n } = useTranslation('mgmt')
  const locale = useLocale()

  return (
    <section className="relative overflow-hidden rounded-xl border bg-gradient-to-br from-teal-deep to-teal text-white shadow-md">
      <span
        aria-hidden
        className="pointer-events-none absolute -end-20 -top-24 size-72 qt-glow text-teal-soft/25"
      />
      <div className="relative grid gap-6 p-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
        <div className="grid gap-2">
          <p className="flex items-center gap-2 text-sm text-white/75">
            <DatabaseBackup className="size-4" aria-hidden /> {t('audit.reset.snapshot')}
          </p>
          <h2 className="font-display text-2xl font-light">{t('audit.reset.title')}</h2>
          <p className="max-w-2xl text-sm text-white/80">{t('audit.reset.body')}</p>
        </div>
        <Button
          size="lg"
          variant="glass"
          onClick={() => setConfirming(true)}
          disabled={reset.isPending}
        >
          <RotateCcw /> {reset.isPending ? t('audit.reset.resetting') : t('audit.reset.title')}
        </Button>
        <div className="border-t border-white/15 pt-4 lg:col-span-2">
          {meta.isPending ? (
            <Skeleton className="h-6 w-80 bg-white/20" />
          ) : meta.isError ? (
            <p className="text-sm text-white/80">{t('audit.reset.metaFailed')}</p>
          ) : (
            <dl className="grid grid-cols-3 gap-x-6 gap-y-3 text-sm md:grid-cols-5 xl:grid-cols-10">
              <div className="col-span-2">
                <dt className="text-white/60">{t('audit.reset.referenceDate')}</dt>
                <dd className="font-display text-lg whitespace-nowrap">
                  {qDate(`${meta.data.referenceDate}T08:00:00+03:00`)}
                </dd>
              </div>
              {Object.entries(meta.data.counts)
                .flatMap(([key, value]) => (isCountKey(key) ? [[key, value] as const] : []))
                .map(([key, value]) => (
                  <div key={key}>
                    <dt className="text-white/60">{t(`audit.reset.counts.${key}`)}</dt>
                    <dd className="font-display text-lg tabular-nums">
                      {value.toLocaleString(locale)}
                    </dd>
                  </div>
                ))}
            </dl>
          )}
        </div>
      </div>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t('audit.reset.confirmTitle')}
        description={t('audit.reset.confirmBody')}
        confirmLabel={t('audit.reset.title')}
        pending={reset.isPending}
        onConfirm={async () => {
          try {
            const result = await reset.mutateAsync()
            setConfirming(false)
            toast.success(t('audit.reset.success'), {
              description: tr(result.message, i18n.language),
            })
          } catch (error) {
            toast.error(error instanceof ApiError ? error.message : t('audit.reset.failed'))
          }
        }}
      />
    </section>
  )
}
