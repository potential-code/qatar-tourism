import { useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { CalendarDays, RefreshCw, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { CornerPattern } from '@/components/brand/CornerPattern'
import { Button } from '@/components/ui/button'
import { qatarTime } from '@/lib/format/qatar-time'
import { cn } from '@/lib/utils'
import { analyticsKeys } from '../queries/analytics.queries'
import { calendarDate } from '../utils/format'

/** Title block: reporting date, Last updated (Qatar time) and refresh. The portal header carries the Demo data indicator. */
export function DashboardHeader({
  asOf,
  referenceDate,
  isFetching,
}: {
  asOf?: string
  referenceDate?: string
  isFetching: boolean
}) {
  const queryClient = useQueryClient()
  const { t } = useTranslation('admin')
  return (
    <header className="qt-grain relative isolate flex flex-wrap items-end justify-between gap-6 overflow-hidden rounded-xl rounded-ss-[3rem] bg-grad-night p-6 text-white shadow-[var(--qt-shadow-lg)] md:p-8">
      <CornerPattern side="a" tone="dark" />
      <div className="grid gap-2">
        <p className="flex items-center gap-2 text-sm text-white/85">
          <CalendarDays className="size-4 text-gold" aria-hidden />
          {t('header.reportingDate', { date: referenceDate ? calendarDate(referenceDate) : '...' })}
        </p>
        <h1 className="font-display text-4xl leading-[1.1] font-light text-white">
          {t('header.title')}
        </h1>
        <p className="max-w-[62ch] text-white/85">{t('header.intro')}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs text-white/80" aria-live="polite">
          {asOf ? t('header.lastUpdated', { time: qatarTime(asOf) }) : t('header.loading')}
        </span>
        <Button
          variant="glass"
          size="sm"
          onClick={() => queryClient.invalidateQueries({ queryKey: analyticsKeys.all })}
          aria-label={t('header.refreshLabel')}
        >
          <RefreshCw className={cn(isFetching && 'animate-spin')} aria-hidden />
          {t('header.refresh')}
        </Button>
        <Button asChild size="sm" variant="glass">
          <Link to="/admin/ai-analytics">
            <Sparkles aria-hidden /> {t('header.askAi')}
          </Link>
        </Button>
      </div>
    </header>
  )
}
