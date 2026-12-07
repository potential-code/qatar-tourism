import type { Access } from '@shared/permissions'
import { useQuery } from '@tanstack/react-query'
import { Ban, CircleCheckBig, Lock, ShieldAlert, UserRound, Users } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Reveal } from '@/components/motion/Reveal'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { tr } from '@/i18n/localised'
import { cn } from '@/lib/utils'
import { ManagePage } from '../../hub/components/ManagePage'
import { Panel } from '../../hub/components/Panel'
import { ErrorPanel, TableSkeleton } from '../../hub/components/QueryStates'
import { TableFrame } from '../../hub/components/TableFrame'
import { permissionsQuery } from '../../hub/queries/governance.queries'
import { humanise } from '../../hub/utils/format'

const ROLES = ['learner', 'trainer', 'admin'] as const

/** Labels are `mgmt:roles.access.<access>`. */
const ACCESS: Record<Access, { Icon: typeof Ban; cls: string }> = {
  none: { Icon: Ban, cls: 'text-muted-foreground' },
  own: { Icon: UserRound, cls: 'text-teal-deep' },
  assigned: { Icon: Users, cls: 'text-teal-deep' },
  authorised: { Icon: CircleCheckBig, cls: 'text-success' },
}

/** Learner fields with a label in `mgmt:roles.fields.*`; anything else is humanised. */
const FIELD_KEYS = new Set([
  'learnerCode',
  'displayName',
  'organisationName',
  'organisationType',
  'jobTitle',
  'jobFunction',
  'seniority',
  'experience',
  'country',
  'city',
  'preferredLanguage',
  'goals',
  'weeklyMinutes',
  'email',
  'mobile',
  'accessibilityRequest',
  'captionsPreference',
])

/** The brief §11 permission matrix, as the server enforces it. Authorised admin only. */
export function RolesPage() {
  const query = useQuery(permissionsQuery())
  const reduce = useReducedMotion()
  const { t, i18n } = useTranslation('mgmt')
  const lang = i18n.language
  const roleTitle = (role: (typeof ROLES)[number]) => t(`roles.roleTitle.${role}`)
  const fieldLabel = (field: string) =>
    FIELD_KEYS.has(field) ? t(`roles.fields.${field}` as never) : humanise(field)

  return (
    <ManagePage title={t('roles.title')} description={t('roles.description')}>
      <Reveal>
        <Panel
          bodyClassName="p-0"
          title={t('roles.matrix.title')}
          description={t('roles.matrix.description')}
        >
          {query.isPending ? (
            <TableSkeleton rows={10} cols={4} />
          ) : query.isError ? (
            <div className="p-6">
              <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
            </div>
          ) : (
            <TableFrame label={t('roles.matrix.title')}>
              <Table>
                <TableHeader>
                  <TableRow className="bg-sand/60 hover:bg-sand/60">
                    <TableHead className="w-[28%] ps-6">{t('roles.matrix.action')}</TableHead>
                    {ROLES.map((r) => (
                      <TableHead key={r} className="w-[24%]">
                        {roleTitle(r)}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {query.data.rows.map((row, i) => {
                    const firstOperational = !row.fromBrief && query.data.rows[i - 1]?.fromBrief
                    return (
                      <motion.tr
                        key={row.action}
                        initial={reduce ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.025 }}
                        className={cn(
                          'border-b align-top',
                          firstOperational && 'border-t-4 border-t-sand-deep',
                        )}
                      >
                        <TableCell className="ps-6 whitespace-normal">
                          <p className="font-medium text-ink">{tr(row.label, lang)}</p>
                          <p className="text-xs text-muted-foreground">
                            {row.fromBrief
                              ? t('roles.matrix.fromBrief')
                              : t('roles.matrix.operational')}
                          </p>
                        </TableCell>
                        {ROLES.map((role) => {
                          const access = ACCESS[row[role] as Access]
                          return (
                            <TableCell key={role} className="whitespace-normal">
                              <p
                                className={cn(
                                  'flex items-center gap-1.5 text-sm font-medium',
                                  access.cls,
                                )}
                              >
                                <access.Icon className="size-4 shrink-0" aria-hidden />{' '}
                                {t(`roles.access.${row[role] as Access}`)}
                              </p>
                              {row.note[role] !== 'No' ? (
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                  {tr(row.note[role], lang)}
                                </p>
                              ) : null}
                            </TableCell>
                          )
                        })}
                      </motion.tr>
                    )
                  })}
                </TableBody>
              </Table>
            </TableFrame>
          )}
        </Panel>
      </Reveal>

      {query.data ? (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Reveal>
            <Panel
              title={t('roles.fieldVisibility.title')}
              description={t('roles.fieldVisibility.description')}
            >
              <div className="grid gap-4 md:grid-cols-3">
                {query.data.fields.map((f) => (
                  <div key={f.role} className="grid content-start gap-2 rounded-xl border p-4">
                    <p className="font-display text-lg text-ink">{roleTitle(f.role)}</p>
                    <p className="text-xs text-muted-foreground">
                      {f.role === 'learner'
                        ? t('roles.fieldVisibility.scope.learner')
                        : f.role === 'trainer'
                          ? t('roles.fieldVisibility.scope.trainer')
                          : t('roles.fieldVisibility.scope.admin')}
                    </p>
                    <ul className="flex flex-wrap gap-1.5">
                      {f.fields.map((field) => (
                        <li
                          key={field}
                          className="rounded-full bg-teal-mist px-2 py-0.5 text-xs text-teal-deep"
                        >
                          {fieldLabel(field)}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                {t('roles.fieldVisibility.contactNote')}
              </p>
            </Panel>
          </Reveal>
          <Reveal delay={0.05}>
            <div className="grid h-full gap-6">
              <Panel title={t('roles.blockedExport.title')}>
                <p className="flex items-start gap-3 rounded-xl bg-maroon-mist p-4 text-sm text-maroon-deep">
                  <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                  {tr(query.data.blockedExportMessage, lang)}
                </p>
                <p className="mt-3 text-xs text-muted-foreground">
                  {t('roles.blockedExport.note')}
                </p>
              </Panel>
              <Panel>
                <p className="flex items-start gap-3 text-sm text-muted-foreground">
                  <Lock className="mt-0.5 size-4 shrink-0 text-teal" aria-hidden />
                  {t('roles.fixedNote')}
                </p>
              </Panel>
            </div>
          </Reveal>
        </div>
      ) : null}
    </ManagePage>
  )
}
