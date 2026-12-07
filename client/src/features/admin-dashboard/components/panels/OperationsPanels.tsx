import { PROGRAMME_LABELS } from '@shared/schemas/admin-labels'
import { CalendarCheck, ClipboardList, Hourglass, MonitorPlay, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Meter } from '@/components/data'
import { EmptyState } from '@/components/ui/empty-state'
import { tr } from '@/i18n/localised'
import { qatarDateTime } from '@/lib/format/qatar-time'
import type { Overview } from '../../queries/analytics.queries'
import { count } from '../../utils/format'
import { PanelCard } from '../PanelCard'

type OpenReport = (report: string, extra?: Record<string, string>) => void

/** Brief §12 operational panels: sessions nearing capacity, marking backlog, inactive learners. */
export function OperationsPanels({ data, openReport }: { data: Overview; openReport: OpenReport }) {
  return (
    <div className="grid grid-cols-3 gap-6">
      <CapacityPanel data={data} openReport={openReport} />
      <BacklogPanel data={data} openReport={openReport} />
      <InactivePanel data={data} openReport={openReport} />
    </div>
  )
}

function CapacityPanel({ data, openReport }: { data: Overview; openReport: OpenReport }) {
  const { t, i18n } = useTranslation('admin')
  const sessions = data.nearingCapacity
  return (
    <PanelCard
      title={t('capacity.title')}
      description={t('capacity.description')}
      info={{
        label: data.definitions.sessionsNearingCapacity.label,
        definition: data.definitions.sessionsNearingCapacity.definition,
      }}
      delay={0.05}
    >
      {sessions.length === 0 ? (
        <EmptyState
          size="sm"
          icon={CalendarCheck}
          title={t('capacity.emptyTitle')}
          description={t('capacity.emptyBody')}
        />
      ) : (
        <ul className="grid gap-4">
          {sessions.slice(0, 4).map((s) => (
            <li key={s.sessionId}>
              <Meter
                label={
                  <span className="flex items-center gap-1.5">
                    {s.format === 'online' ? (
                      <MonitorPlay
                        className="size-3.5 text-teal"
                        aria-label={t('capacity.online')}
                      />
                    ) : (
                      <Users className="size-3.5 text-teal" aria-label={t('capacity.inPerson')} />
                    )}
                    <span className="truncate">{tr(s.title, i18n.language)}</span>
                  </span>
                }
                value={s.confirmed}
                max={s.capacity}
                toneLabel={
                  s.confirmed >= s.capacity ? t('capacity.full') : t('capacity.nearlyFull')
                }
                caption={`${s.code} · ${qatarDateTime(s.startsAt, { year: false })} · ${t('capacity.seats', { confirmed: s.confirmed, capacity: s.capacity })}${s.waitlisted ? ` · ${t('capacity.waitlisted', { value: s.waitlisted })}` : ''}`}
              />
            </li>
          ))}
        </ul>
      )}
      {data.nextFullest.length ? (
        <div className="mt-5 border-t pt-4">
          <p className="mb-3 text-xs font-medium text-muted-foreground">{t('capacity.nextMost')}</p>
          <ul className="grid gap-3">
            {data.nextFullest.map((s) => (
              <li key={s.sessionId}>
                <Meter
                  label={<span className="truncate text-xs">{tr(s.title, i18n.language)}</span>}
                  value={s.confirmed}
                  max={s.capacity}
                  caption={`${s.code} · ${qatarDateTime(s.startsAt, { year: false, label: false })} · ${t('capacity.seats', { confirmed: s.confirmed, capacity: s.capacity })}`}
                />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <PanelLink onClick={() => openReport('sessions', { view: 'upcoming' })}>
        {t('capacity.view')}
      </PanelLink>
    </PanelCard>
  )
}

function BacklogPanel({ data, openReport }: { data: Overview; openReport: OpenReport }) {
  const { t, i18n } = useTranslation('admin')
  const rows = data.backlog
  const max = Math.max(1, ...rows.map((r) => r.total))
  return (
    <PanelCard
      title={t('backlog.title')}
      description={t('backlog.description')}
      info={{
        label: data.definitions.markingBacklog.label,
        definition: data.definitions.markingBacklog.definition,
      }}
      delay={0.1}
    >
      {rows.length === 0 ? (
        <EmptyState
          size="sm"
          icon={ClipboardList}
          title={t('backlog.emptyTitle')}
          description={t('backlog.emptyBody')}
        />
      ) : (
        <ul className="grid gap-3">
          {rows.slice(0, 5).map((r) => (
            <li
              key={r.trainerId}
              className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1"
            >
              <span className="truncate text-sm text-ink">{tr(r.trainerName, i18n.language)}</span>
              <span className="text-sm font-semibold tabular-nums">{r.total}</span>
              <div className="col-span-2 h-1.5 overflow-hidden rounded-full bg-maroon-mist">
                <div
                  className="h-full rounded-full bg-maroon"
                  style={{ width: `${(r.total / max) * 100}%` }}
                />
              </div>
              <span className="col-span-2 text-[11px] text-muted-foreground">
                {t('backlog.detail', {
                  submissions: r.submissions,
                  drafts: r.draftScores,
                  days: r.oldestDays,
                })}
                {r.overdue ? t('backlog.overdue', { value: r.overdue }) : ''}
              </span>
            </li>
          ))}
        </ul>
      )}
      <PanelLink onClick={() => openReport('assignments', { view: 'pending' })}>
        {t('backlog.view')}
      </PanelLink>
    </PanelCard>
  )
}

function InactivePanel({ data, openReport }: { data: Overview; openReport: OpenReport }) {
  const { t, i18n } = useTranslation('admin')
  const { count: total, sample } = data.inactive
  return (
    <PanelCard
      title={t('inactive.title')}
      description={t('inactive.description')}
      info={{
        label: data.definitions.inactiveLearners.label,
        definition: data.definitions.inactiveLearners.definition,
      }}
      delay={0.15}
    >
      <p className="font-display text-5xl leading-none font-light tabular-nums text-maroon-deep">
        {count(total)}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">{t('inactive.caption')}</p>
      {sample.length ? (
        <ul className="mt-4 grid gap-2">
          {sample.map((s) => (
            <li
              key={`${s.learnerCode}-${s.programme}`}
              className="flex items-center justify-between gap-2 text-sm"
            >
              <span className="min-w-0 truncate">
                <span className="font-medium text-ink">{tr(s.learnerName, i18n.language)}</span>{' '}
                <span className="text-xs text-muted-foreground">
                  {s.learnerCode} · {tr(PROGRAMME_LABELS[s.programme], i18n.language)}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                <Hourglass className="size-3" aria-hidden />
                {t('inactive.days', { count: s.days })}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      <PanelLink onClick={() => openReport('learners', { view: 'inactive' })}>
        {t('inactive.view')}
      </PanelLink>
    </PanelCard>
  )
}

function PanelLink({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-auto self-start pt-5 text-sm font-medium text-teal underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      {children}
    </button>
  )
}
