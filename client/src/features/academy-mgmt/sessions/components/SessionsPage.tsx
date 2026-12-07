import { PROGRAMME_LABELS } from '@shared/schemas/admin-labels'
import { useQuery } from '@tanstack/react-query'
import { CalendarX2, Search } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { tr } from '@/i18n/localised'
import { useLocale } from '@/lib/format/useLocale'
import { ManagePage } from '../../hub/components/ManagePage'
import { OptionSelect, optionsOf } from '../../hub/components/OptionSelect'
import { ErrorPanel, TableSkeleton } from '../../hub/components/QueryStates'
import { SortHeader, type SortState, sortRows } from '../../hub/components/SortHeader'
import { StatusPill } from '../../hub/components/StatusPill'
import { TableFrame } from '../../hub/components/TableFrame'
import { humanise, qDateTime } from '../../hub/utils/format'
import { adminSessionsQuery, type SessionItem } from '../queries/sessions.queries'
import { CapacityBar } from './CapacityBar'
import { ChangeRequestsPanel } from './ChangeRequestsPanel'
import { SessionSheet } from './SessionSheet'
import { WaitlistView } from './WaitlistView'

const STATUSES = ['draft', 'published', 'full', 'completed', 'cancelled'] as const
const FORMATS = ['in_person', 'online'] as const
type Key = 'code' | 'programme' | 'trainerName' | 'startsAt' | 'format' | 'confirmed' | 'status'

export function SessionsPage({ view }: { view?: 'waitlist' }) {
  const { t, i18n } = useTranslation('mgmt')
  const lang = i18n.language
  const query = useQuery(adminSessionsQuery())
  const STATUS = Object.fromEntries(STATUSES.map((k) => [k, t(`sessions.status.${k}`)]))
  const FORMAT = Object.fromEntries(FORMATS.map((k) => [k, t(`sessions.format.${k}`)])) as Record<
    (typeof FORMATS)[number],
    string
  >
  const programmeOptions = optionsOf(PROGRAMME_LABELS).map((o) => ({
    ...o,
    label: t('sessions.page.programmeCode', { code: o.value }),
  }))
  const reduce = useReducedMotion()
  const [search, setSearch] = useState('')
  const [programme, setProgramme] = useState<string | null>(null)
  const [status, setStatus] = useState<string | null>(null)
  const [format, setFormat] = useState<string | null>(null)
  const [sort, setSort] = useState<SortState<Key>>({ key: 'startsAt', direction: 'asc' })
  const [open, setOpen] = useState<SessionItem | null>(null)

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase()
    const filtered = (query.data?.items ?? []).filter(
      (s) =>
        (!programme || s.programme === programme) &&
        (!status || s.status === status) &&
        (!format || s.format === format) &&
        (!term ||
          `${s.code} ${s.title} ${s.trainerName} ${tr(s.title, lang)} ${tr(s.trainerName, lang)}`
            .toLowerCase()
            .includes(term)),
    )
    return sortRows(filtered, sort)
  }, [query.data, search, programme, status, format, sort, lang])

  const items = query.data?.items ?? []
  const filtered = Boolean(search || programme || status || format)
  const header = (label: string, column: Key) => (
    <SortHeader label={label} column={column} sort={sort} onSort={setSort} />
  )

  return (
    <ManagePage title={t('sessions.page.title')} description={t('sessions.page.description')}>
      {view === 'waitlist' ? <WaitlistView /> : null}
      {items.length ? (
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Summary label={t('sessions.summary.sessions')} value={items.length} />
          <Summary
            label={t('sessions.summary.upcoming')}
            value={items.filter((s) => s.status === 'published' || s.status === 'full').length}
          />
          <Summary
            label={t('sessions.summary.confirmed')}
            value={items.reduce((n, s) => n + s.confirmed, 0)}
          />
          <Summary
            label={t('sessions.summary.waitlists')}
            value={items.reduce((n, s) => n + s.waitlisted, 0)}
          />
        </dl>
      ) : null}
      <section className="overflow-hidden rounded-xl border bg-card shadow-xs">
        <div className="flex flex-wrap items-center gap-3 border-b border-border/70 px-6 py-4">
          <div className="relative min-w-64 flex-1">
            <Search
              aria-hidden
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('sessions.page.searchPlaceholder')}
              aria-label={t('sessions.page.searchLabel')}
              className="h-10 rounded-lg ps-9"
            />
          </div>
          <OptionSelect
            ariaLabel={t('sessions.page.programme')}
            className="h-10 w-40 rounded-lg bg-white"
            value={programme}
            onChange={setProgramme}
            options={programmeOptions}
            allowNone
            noneLabel={t('sessions.page.allProgrammes')}
          />
          <OptionSelect
            ariaLabel={t('sessions.page.status')}
            className="h-10 w-40 rounded-lg bg-white"
            value={status}
            onChange={setStatus}
            options={optionsOf(STATUS)}
            allowNone
            noneLabel={t('sessions.page.allStatuses')}
          />
          <OptionSelect
            ariaLabel={t('sessions.page.format')}
            className="h-10 w-40 rounded-lg bg-white"
            value={format}
            onChange={setFormat}
            options={optionsOf(FORMAT)}
            allowNone
            noneLabel={t('sessions.page.allFormats')}
          />
          {filtered ? (
            <Button
              variant="ghost"
              onClick={() => {
                setSearch('')
                setProgramme(null)
                setStatus(null)
                setFormat(null)
              }}
            >
              {t('sessions.page.resetFilters')}
            </Button>
          ) : null}
        </div>
        {query.isPending ? (
          <TableSkeleton cols={7} />
        ) : query.isError ? (
          <div className="p-6">
            <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={CalendarX2}
            title={t('sessions.page.emptyTitle')}
            description={t('sessions.page.emptyBody')}
          />
        ) : (
          <TableFrame label={t('sessions.page.tableLabel')}>
            <Table>
              <TableHeader>
                <TableRow className="bg-sand/60 hover:bg-sand/60">
                  <SortHeader
                    label={t('sessions.columns.session')}
                    column="code"
                    sort={sort}
                    onSort={setSort}
                    className="ps-6"
                  />
                  {header(t('sessions.columns.trainer'), 'trainerName')}
                  {header(t('sessions.columns.qatarTime'), 'startsAt')}
                  {header(t('sessions.columns.format'), 'format')}
                  {header(t('sessions.columns.capacity'), 'confirmed')}
                  <TableHead>{t('sessions.columns.attendance')}</TableHead>
                  {header(t('sessions.columns.status'), 'status')}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((s, i) => (
                  <motion.tr
                    key={s.id}
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: Math.min(i, 15) * 0.015 }}
                    className="cursor-pointer border-b transition-colors hover:bg-teal-mist/40"
                    onClick={() => setOpen(s)}
                  >
                    <TableCell className="ps-6">
                      <button
                        type="button"
                        className="grid text-start focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        onClick={(e) => {
                          e.stopPropagation()
                          setOpen(s)
                        }}
                      >
                        <span className="font-medium text-ink">{tr(s.title, lang)}</span>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {s.code} | {t('sessions.page.programmeCode', { code: s.programme })}
                          {s.reschedules ? ` | ${t('sessions.page.rescheduled')}` : ''}
                        </span>
                      </button>
                    </TableCell>
                    <TableCell className="text-sm">{tr(s.trainerName, lang)}</TableCell>
                    <TableCell className="text-sm tabular-nums">{qDateTime(s.startsAt)}</TableCell>
                    <TableCell className="text-sm">{FORMAT[s.format]}</TableCell>
                    <TableCell>
                      <CapacityBar
                        used={s.confirmed + s.offered}
                        capacity={s.capacity}
                        waitlist={s.waitlisted}
                      />
                    </TableCell>
                    <TableCell className="text-sm tabular-nums">
                      {s.marked ? (
                        t('sessions.page.attendanceOf', { present: s.present, marked: s.marked })
                      ) : (
                        <span className="text-muted-foreground">
                          {t('sessions.page.notYetDue')}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusPill
                        tone={
                          s.status === 'cancelled'
                            ? 'bad'
                            : s.status === 'completed'
                              ? 'neutral'
                              : s.status === 'full'
                                ? 'warn'
                                : 'info'
                        }
                      >
                        {humanise(s.status)}
                      </StatusPill>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </TableFrame>
        )}
      </section>
      <ChangeRequestsPanel />
      <SessionSheet session={open} onClose={() => setOpen(null)} />
    </ManagePage>
  )
}

function Summary({ label, value }: { label: string; value: number }) {
  const locale = useLocale()
  return (
    <div className="rounded-xl border bg-card px-5 py-4 shadow-xs">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="font-display text-3xl font-light text-ink tabular-nums">
        {value.toLocaleString(locale)}
      </dd>
    </div>
  )
}
