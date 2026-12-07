import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import {
  ArrowUpRight,
  Award,
  BookOpenText,
  CalendarRange,
  ClipboardCheck,
  FolderLock,
  GraduationCap,
  Inbox,
  type LucideIcon,
  Plug,
  Route,
  ScrollText,
  ShieldCheck,
  UsersRound,
} from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { CountUp } from '@/components/motion/CountUp'
import { Stagger, StaggerItem } from '@/components/motion/Reveal'
import { cardHover } from '@/components/motion/variants'
import { cn } from '@/lib/utils'
import { hubOverviewQuery } from '../queries/governance.queries'
import { ManagePage } from './ManagePage'
import { CardsSkeleton, ErrorPanel } from './QueryStates'

type Counts = {
  users: number
  learners: number
  trainers: number
  programmes: number
  paths: number
  courses: number
  sessions: number
  assessments: number
  auditEvents: number
  pendingApprovals: number
  contentPackages: number
  credentials: number
}

type AreaKey =
  | 'users'
  | 'trainers'
  | 'programmes'
  | 'paths'
  | 'courses'
  | 'sessions'
  | 'assessments'
  | 'roles'
  | 'integrations'
  | 'content'
  | 'approvals'
  | 'certificates'
  | 'audit'

type Area = {
  to: string
  /** `mgmt:hub.areas.<key>` holds the title, description and counted unit. */
  key: AreaKey
  icon: LucideIcon
  metric: (c: Counts, extra: { roles: number; integrations: number; demo: number }) => number
  featured?: boolean
}

const AREAS: Area[] = [
  {
    to: '/admin/manage/users',
    key: 'users',
    icon: UsersRound,
    metric: (c) => c.learners,
    featured: true,
  },
  {
    to: '/admin/manage/trainers',
    key: 'trainers',
    icon: GraduationCap,
    metric: (c) => c.trainers,
  },
  {
    to: '/admin/manage/programmes',
    key: 'programmes',
    icon: BookOpenText,
    metric: (c) => c.programmes,
  },
  {
    to: '/admin/manage/paths',
    key: 'paths',
    icon: Route,
    metric: (c) => c.paths,
    featured: true,
  },
  {
    to: '/admin/manage/courses',
    key: 'courses',
    icon: BookOpenText,
    metric: (c) => c.courses,
  },
  {
    to: '/admin/manage/sessions',
    key: 'sessions',
    icon: CalendarRange,
    metric: (c) => c.sessions,
  },
  {
    to: '/admin/manage/assessments',
    key: 'assessments',
    icon: ClipboardCheck,
    metric: (c) => c.assessments,
  },
  {
    to: '/admin/manage/roles',
    key: 'roles',
    icon: ShieldCheck,
    metric: (_c, e) => e.roles,
  },
  {
    to: '/admin/manage/integrations',
    key: 'integrations',
    icon: Plug,
    metric: (_c, e) => e.integrations,
  },
  {
    to: '/admin/manage/content',
    key: 'content',
    icon: FolderLock,
    metric: (c) => c.contentPackages,
  },
  {
    to: '/admin/manage/approvals',
    key: 'approvals',
    icon: Inbox,
    metric: (c) => c.pendingApprovals,
  },
  {
    to: '/admin/manage/certificates',
    key: 'certificates',
    icon: Award,
    metric: (c) => c.credentials,
  },
  {
    to: '/admin/manage/audit',
    key: 'audit',
    icon: ScrollText,
    metric: (c) => c.auditEvents,
  },
]

export function HubOverview() {
  const query = useQuery(hubOverviewQuery())
  const reduce = useReducedMotion()
  const { t } = useTranslation('mgmt')

  return (
    <ManagePage
      title={t('hub.title')}
      hub
      crumbs={[{ label: t('hub.title') }]}
      description={t('hub.description')}
    >
      {query.isPending ? (
        <CardsSkeleton count={13} className="grid gap-5 xl:grid-cols-4 lg:grid-cols-3" />
      ) : query.isError ? (
        <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <Stagger className="grid auto-rows-fr gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {AREAS.map((area) => {
            const value = area.metric(query.data.counts, {
              roles: query.data.roles,
              integrations: query.data.integrations.total,
              demo: query.data.integrations.demo,
            })
            return (
              <StaggerItem key={area.to} className={cn(area.featured && 'xl:col-span-2')}>
                <Link
                  to={area.to as never}
                  className="block h-full rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <motion.article
                    initial="rest"
                    whileHover={reduce ? undefined : 'hover'}
                    whileTap={reduce ? undefined : 'press'}
                    variants={cardHover}
                    className={cn(
                      'group relative flex h-full flex-col gap-5 overflow-hidden rounded-xl border p-6',
                      area.featured ? 'bg-teal-deep text-white' : 'bg-card',
                    )}
                  >
                    {area.featured ? (
                      <span
                        aria-hidden
                        className="pointer-events-none absolute -end-16 -top-24 size-64 rounded-full bg-teal-soft/20 blur-2xl"
                      />
                    ) : null}
                    <div className="flex items-start justify-between gap-4">
                      <span
                        className={cn(
                          'grid size-11 place-items-center rounded-full',
                          area.featured ? 'bg-white/12 text-white' : 'bg-teal-mist text-teal-deep',
                        )}
                      >
                        <area.icon className="size-5" aria-hidden />
                      </span>
                      <ArrowUpRight
                        aria-hidden
                        className={cn(
                          'size-5 transition-transform duration-300 rtl:-scale-x-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5',
                          area.featured ? 'text-white/70' : 'text-teal/50 group-hover:text-teal',
                        )}
                      />
                    </div>
                    <div className="grid gap-1.5">
                      <h2
                        className={cn(
                          'font-display text-xl font-normal',
                          area.featured ? 'text-white' : 'text-ink',
                        )}
                      >
                        {t(`hub.areas.${area.key}.title`)}
                      </h2>
                      <p
                        className={cn(
                          'text-sm leading-relaxed',
                          area.featured ? 'text-white/75' : 'text-muted-foreground',
                        )}
                      >
                        {t(`hub.areas.${area.key}.description`)}
                      </p>
                    </div>
                    <p className="mt-auto flex items-baseline gap-2">
                      <span className="font-display text-4xl leading-none font-light tabular-nums">
                        <CountUp value={value} />
                      </span>
                      <span
                        className={cn(
                          'text-sm',
                          area.featured ? 'text-white/70' : 'text-muted-foreground',
                        )}
                      >
                        {t(`hub.areas.${area.key}.unit`, { count: value })}
                      </span>
                    </p>
                  </motion.article>
                </Link>
              </StaggerItem>
            )
          })}
        </Stagger>
      )}
    </ManagePage>
  )
}
