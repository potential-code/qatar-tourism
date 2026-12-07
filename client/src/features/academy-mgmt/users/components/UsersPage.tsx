import { PROGRAMME_LABELS } from '@shared/schemas/admin-labels'
import type { AdminUserListQuery } from '@shared/schemas/admin-users'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { ChevronRight, Search, UserPlus, UsersRound } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PersonAvatar } from '@/components/data/PersonAvatar'
import { Badge } from '@/components/ui/badge'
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
import { ManagePage } from '../../hub/components/ManagePage'
import { OptionSelect, optionsOf } from '../../hub/components/OptionSelect'
import { Pager } from '../../hub/components/Pager'
import { ErrorPanel, TableSkeleton } from '../../hub/components/QueryStates'
import { StatusPill } from '../../hub/components/StatusPill'
import { TableFrame } from '../../hub/components/TableFrame'
import { qDate } from '../../hub/utils/format'
import { usersListQuery } from '../queries/users.queries'
import { ACCOUNT_STATUS, ROLE_LABEL, userLabel } from '../utils/status'
import { LearnerFormDialog } from './LearnerFormDialog'

export type UsersSearch = Partial<AdminUserListQuery>

export function UsersPage({
  search,
  onSearch,
}: {
  search: UsersSearch
  onSearch: (next: UsersSearch) => void
}) {
  const { t, i18n } = useTranslation('mgmt')
  const lang = i18n.language
  const query = useQuery(usersListQuery(search))
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const [text, setText] = useState(search.search ?? '')
  const [adding, setAdding] = useState(false)

  // Debounced free-text search, kept in the URL so a filtered view can be shared.
  useEffect(() => {
    const id = setTimeout(() => {
      if ((search.search ?? '') !== text)
        onSearch({ ...search, search: text || undefined, page: 1 })
    }, 300)
    return () => clearTimeout(id)
  }, [text, search, onSearch])

  const open = (userId: string) =>
    navigate({ to: '/admin/manage/users/$userId', params: { userId } })
  const filtered = Boolean(search.search || search.role || search.status || search.programme)

  return (
    <ManagePage
      title={t('users.list.title')}
      description={t('users.list.description')}
      actions={
        <Button onClick={() => setAdding(true)}>
          <UserPlus /> {t('users.list.add')}
        </Button>
      }
    >
      <section className="overflow-hidden rounded-xl border bg-card shadow-xs">
        <div className="flex flex-wrap items-end gap-3 border-b border-border/70 px-6 py-4">
          <div className="relative min-w-72 flex-1">
            <Search
              aria-hidden
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t('users.list.searchPlaceholder')}
              aria-label={t('users.list.searchLabel')}
              className="h-10 rounded-lg ps-9"
            />
          </div>
          <OptionSelect
            ariaLabel={t('users.list.roleFilter')}
            className="h-10 w-40 rounded-lg bg-white"
            value={search.role}
            onChange={(v) =>
              onSearch({ ...search, role: (v ?? undefined) as UsersSearch['role'], page: 1 })
            }
            options={Object.keys(ROLE_LABEL).map((value) => ({
              value,
              label: userLabel('role', value),
            }))}
            allowNone
            noneLabel={t('users.list.allRoles')}
          />
          <OptionSelect
            ariaLabel={t('users.list.statusFilter')}
            className="h-10 w-40 rounded-lg bg-white"
            value={search.status}
            onChange={(v) =>
              onSearch({ ...search, status: (v ?? undefined) as UsersSearch['status'], page: 1 })
            }
            options={Object.entries(ACCOUNT_STATUS).map(([value, s]) => ({
              value,
              label: userLabel('accountStatus', value, s.label),
            }))}
            allowNone
            noneLabel={t('users.list.allStatuses')}
          />
          <OptionSelect
            ariaLabel={t('users.list.programmeFilter')}
            className="h-10 w-44 rounded-lg bg-white"
            value={search.programme}
            onChange={(v) =>
              onSearch({
                ...search,
                programme: (v ?? undefined) as UsersSearch['programme'],
                page: 1,
              })
            }
            options={optionsOf(PROGRAMME_LABELS).map((o) => ({
              ...o,
              label: userLabel('programme', o.value, o.label),
            }))}
            allowNone
            noneLabel={t('users.list.allProgrammes')}
          />
          {filtered ? (
            <Button
              variant="ghost"
              onClick={() => {
                setText('')
                onSearch({ pageSize: search.pageSize })
              }}
            >
              {t('actions.resetFilters', { ns: 'common' })}
            </Button>
          ) : null}
        </div>

        {query.isPending ? (
          <TableSkeleton cols={6} />
        ) : query.isError ? (
          <div className="p-6">
            <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
          </div>
        ) : query.data.items.length === 0 ? (
          <EmptyState
            icon={UsersRound}
            title={t('users.list.emptyTitle')}
            description={t('users.list.emptyBody')}
            action={
              <Button variant="outline" onClick={() => onSearch({ pageSize: search.pageSize })}>
                {t('actions.resetFilters', { ns: 'common' })}
              </Button>
            }
          />
        ) : (
          <TableFrame label={t('users.list.tableLabel')}>
            <Table>
              <TableHeader>
                <TableRow className="bg-sand/60 hover:bg-sand/60">
                  <TableHead className="ps-6">{t('users.list.colPerson')}</TableHead>
                  <TableHead>{t('users.list.colOrganisation')}</TableHead>
                  <TableHead>{t('users.list.colRole')}</TableHead>
                  <TableHead>{t('users.list.colProgrammes')}</TableHead>
                  <TableHead>{t('users.list.colStatus')}</TableHead>
                  <TableHead>{t('users.list.colLastActivity')}</TableHead>
                  <TableHead className="w-10 pe-6">
                    <span className="sr-only">{t('actions.open', { ns: 'common' })}</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.data.items.map((row, index) => {
                  const status = ACCOUNT_STATUS[row.status] ?? {
                    label: row.status,
                    tone: 'neutral' as const,
                  }
                  return (
                    <motion.tr
                      key={row.id}
                      initial={reduce ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(index, 12) * 0.02, duration: 0.3 }}
                      className="group cursor-pointer border-b transition-colors hover:bg-teal-mist/40"
                      onClick={() => open(row.id)}
                    >
                      <TableCell className="ps-6">
                        <div className="flex items-center gap-3">
                          <PersonAvatar name={row.name} src={row.image} />
                          <div className="grid">
                            <button
                              type="button"
                              className="text-start font-medium text-ink hover:text-teal focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                              onClick={(e) => {
                                e.stopPropagation()
                                open(row.id)
                              }}
                            >
                              {tr(row.name, lang)}
                            </button>
                            <span className="text-xs text-muted-foreground tabular-nums">
                              {row.learnerCode ?? t('users.list.staffAccount')}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-56 truncate text-sm">
                        {tr(row.organisation, lang) ?? t('users.list.notSpecified')}
                      </TableCell>
                      <TableCell className="text-sm">{userLabel('role', row.role)}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {row.programmes.length ? (
                            row.programmes.map((p) => (
                              <Badge
                                key={p}
                                variant="outline"
                                className="border-teal/30 text-teal-deep"
                              >
                                {p}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              {t('status.none', { ns: 'common' })}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusPill tone={status.tone}>
                          {userLabel('accountStatus', row.status, status.label)}
                        </StatusPill>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground tabular-nums">
                        {row.lastActivityAt
                          ? qDate(row.lastActivityAt)
                          : t('users.list.noActivity')}
                      </TableCell>
                      <TableCell className="pe-6">
                        <ChevronRight
                          aria-hidden
                          className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-teal rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                        />
                      </TableCell>
                    </motion.tr>
                  )
                })}
              </TableBody>
            </Table>
          </TableFrame>
        )}
        {query.data && query.data.total > 0 ? (
          <Pager
            page={search.page ?? 1}
            pageSize={search.pageSize ?? 25}
            total={query.data.total}
            noun="accounts"
            onPage={(page) => onSearch({ ...search, page })}
            onPageSize={(pageSize) => onSearch({ ...search, pageSize, page: 1 })}
          />
        ) : null}
      </section>
      <LearnerFormDialog open={adding} onOpenChange={setAdding} onCreated={open} />
    </ManagePage>
  )
}
