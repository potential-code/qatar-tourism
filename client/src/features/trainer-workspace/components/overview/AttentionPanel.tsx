import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileText,
  MessageSquareWarning,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { CornerPattern } from '@/components/brand/CornerPattern'
import { tr } from '@/i18n/localised'
import { qatarDateShort } from '@/lib/format/qatar-time'
import type { OverviewData } from '../../types'

function Row({
  icon: Icon,
  title,
  detail,
  action,
}: {
  icon: typeof FileText
  title: ReactNode
  detail: ReactNode
  action: ReactNode
}) {
  return (
    <li className="flex gap-3 py-3 first:pt-0 last:pb-0">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-maroon-mist text-maroon-deep">
        <Icon aria-hidden className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink">{title}</p>
        <p className="text-sm text-muted-foreground">{detail}</p>
        <div className="mt-1">{action}</div>
      </div>
    </li>
  )
}

const linkClass = 'inline-flex items-center gap-1 text-sm font-medium text-teal hover:underline'

/** What needs the trainer now: attendance, the marking queue and learners' change requests. */
export function AttentionPanel({ data }: { data: OverviewData }) {
  const { t, i18n } = useTranslation('trainer')
  const lang = i18n.language
  const items: ReactNode[] = []
  for (const s of data.needsMarking.slice(0, 3)) {
    items.push(
      <Row
        key={`att-${s.id}`}
        icon={ClipboardList}
        title={t('overview.attention.outstanding', { count: s.outstanding })}
        detail={`${tr(s.title, lang)}${lang === 'ar' ? '، ' : ', '}${qatarDateShort(s.startsAt)}`}
        action={
          <Link
            to="/trainer/attendance/$sessionId"
            params={{ sessionId: s.id }}
            className={linkClass}
          >
            {t('overview.attention.recordAttendance')}{' '}
            <ArrowRight aria-hidden className="size-3.5 rtl:-scale-x-100" />
          </Link>
        }
      />,
    )
  }
  if (data.stats.markingQueue > 0) {
    items.push(
      <Row
        key="marking"
        icon={FileText}
        title={t('overview.attention.markingQueue', { count: data.stats.markingQueue })}
        detail={t('overview.attention.markingDetail')}
        action={
          <Link to={'/trainer/assignments' as never} className={linkClass}>
            {t('overview.attention.openMarking')}{' '}
            <ArrowRight aria-hidden className="size-3.5 rtl:-scale-x-100" />
          </Link>
        }
      />,
    )
  }
  for (const r of data.requests) {
    items.push(
      <Row
        key={r.id}
        icon={MessageSquareWarning}
        title={t(
          r.kind === 'cancel'
            ? 'overview.attention.requestCancel'
            : 'overview.attention.requestReschedule',
          { code: r.learnerCode },
        )}
        detail={t('overview.attention.requestDetail', {
          title: tr(r.sessionTitle, lang),
          reason: r.reason ? tr(r.reason, lang) : t('overview.attention.notGiven'),
        })}
        action={null}
      />,
    )
  }

  return (
    <section
      className="relative isolate overflow-hidden flex flex-col gap-4 rounded-xl border bg-gradient-to-br from-white to-rose-mist p-5 md:p-6"
      aria-labelledby="attention-heading"
    >
      <CornerPattern side="b" />
      <h2 id="attention-heading" className="font-display text-2xl font-light text-ink">
        {t('overview.attention.heading')}
      </h2>
      {items.length === 0 ? (
        <p className="flex items-center gap-2 rounded-lg bg-success/10 px-3 py-3 text-sm text-success">
          <CheckCircle2 aria-hidden className="size-4" /> {t('overview.attention.caughtUp')}
        </p>
      ) : (
        <ul className="divide-y">{items}</ul>
      )}
      <p className="text-xs text-muted-foreground">
        {t('overview.attention.footer', { count: data.stats.rescheduleRequests })}
      </p>
    </section>
  )
}
