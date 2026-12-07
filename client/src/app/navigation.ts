import type { ProgrammeCode } from '@shared/constants'
import type { Role } from '@shared/roles'
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  FileText,
  FolderOpen,
  GraduationCap,
  History,
  LayoutDashboard,
  type LucideIcon,
  MessagesSquare,
  Presentation,
  Settings2,
  Sparkles,
  TrendingUp,
  UserRound,
  Users,
} from 'lucide-react'
import type { resources } from '@/i18n'

/**
 * Single source of truth for portal navigation (brief §5 learner, §10 trainer, §12 admin).
 * Visibility only: every API enforces access itself.
 */

/** What the portal knows about the viewer when it decides which items to show. */
export interface NavContext {
  /** Programmes the learner is enrolled in; null while unknown (show everything). */
  programmes: readonly ProgrammeCode[] | null
  /**
   * The programme picked in the "My programmes" switcher; null while unknown. Programme-only
   * items follow it, so a learner on B never sees A's certification tabs.
   */
  activeProgramme?: ProgrammeCode | null
}

/** Keys of `learner:nav.*`: the learner portal follows the visitor's language (29 Oct update). */
export type LearnerNavKey =
  | 'overview'
  | 'myLearning'
  | 'assessments'
  | 'aiPractice'
  | 'mySessions'
  | 'assignments'
  | 'progress'
  | 'certificates'
  | 'myLearningRecord'
  | 'profile'

/** Keys of `common:trainerNav.*`. */
export type TrainerNavKey = keyof (typeof resources)['en']['common']['trainerNav']
/** Keys of `common:adminNav.*`. */
export type AdminNavKey = keyof (typeof resources)['en']['common']['adminNav']
export type NavLabelKey = LearnerNavKey | TrainerNavKey | AdminNavKey

/**
 * Namespace and prefix each portal's `labelKey` resolves under: learner items use `learner:nav`,
 * trainer items `common:trainerNav`, admin items `common:adminNav`.
 */
export const NAV_KEY_PREFIX: Record<Role, string> = {
  learner: 'learner:nav.',
  trainer: 'common:trainerNav.',
  admin: 'common:adminNav.',
}

export interface NavItem {
  label: string
  /**
   * Translation key under the portal's prefix (`NAV_KEY_PREFIX`); `label` stays the English text
   * and the fallback.
   */
  labelKey?: NavLabelKey
  to: string
  icon?: LucideIcon
  /** Nested children render indented under the parent (admin hierarchy, brief §12). */
  children?: NavItem[]
  /** Hides the item when it returns false. Absent means always shown. */
  visible?: (ctx: NavContext) => boolean
}

/**
 * Certificates belong to the Program A certification track only (brief §5: B has none). Shown
 * while the learner is viewing A, or before the active programme is known and A is held.
 */
const hasCertificationTrack = (ctx: NavContext) => {
  if (ctx.activeProgramme) return ctx.activeProgramme === 'A'
  return ctx.programmes === null || ctx.programmes.includes('A')
}

/**
 * Trainer-led sessions belong to Program A; Program B has none (brief §5). Hidden while the
 * learner is viewing B. Sessions stay reachable from A, and by URL, for anyone who wants them.
 */
const hasSessions = (ctx: NavContext) => {
  if (ctx.activeProgramme) return ctx.activeProgramme !== 'B'
  return ctx.programmes === null || ctx.programmes.some((p) => p !== 'B')
}

export interface NavSection {
  label?: string
  items: NavItem[]
}

export const LEARNER_NAV: NavSection[] = [
  {
    items: [
      { label: 'Overview', labelKey: 'overview', to: '/learner', icon: LayoutDashboard },
      { label: 'Progress', labelKey: 'progress', to: '/learner/progress', icon: TrendingUp },
      { label: 'My learning', labelKey: 'myLearning', to: '/learner/learning', icon: BookOpen },
      {
        label: 'Assessments',
        labelKey: 'assessments',
        to: '/learner/assessments',
        icon: ClipboardCheck,
      },
      {
        label: 'AI practice',
        labelKey: 'aiPractice',
        to: '/learner/practice',
        icon: MessagesSquare,
      },
      {
        label: 'My sessions',
        labelKey: 'mySessions',
        to: '/learner/sessions',
        icon: CalendarDays,
        visible: hasSessions,
      },
      { label: 'Assignments', labelKey: 'assignments', to: '/learner/assignments', icon: FileText },
      {
        label: 'Certificates',
        labelKey: 'certificates',
        to: '/learner/certificates',
        icon: Award,
        visible: hasCertificationTrack,
      },
      {
        label: 'My Learning Record',
        labelKey: 'myLearningRecord',
        to: '/learner/record',
        icon: History,
      },
      { label: 'Profile', labelKey: 'profile', to: '/learner/profile', icon: UserRound },
    ],
  },
]

export const TRAINER_NAV: NavSection[] = [
  {
    items: [
      { label: 'Overview', labelKey: 'overview', to: '/trainer', icon: LayoutDashboard },
      { label: 'My sessions', labelKey: 'mySessions', to: '/trainer/sessions', icon: CalendarDays },
      {
        label: 'Assigned learners',
        labelKey: 'assignedLearners',
        to: '/trainer/learners',
        icon: Users,
      },
      {
        label: 'Attendance and scores',
        labelKey: 'attendance',
        to: '/trainer/attendance',
        icon: ClipboardList,
      },
      { label: 'Assignments', labelKey: 'assignments', to: '/trainer/assignments', icon: FileText },
      {
        label: 'Notification log',
        labelKey: 'notificationLog',
        to: '/trainer/sessions/notification-log',
        icon: Bell,
      },
      { label: 'Resources', labelKey: 'resources', to: '/trainer/resources', icon: FolderOpen },
      { label: 'Profile', labelKey: 'profile', to: '/trainer/profile', icon: UserRound },
    ],
  },
]

/** Exact hierarchy from brief §12. */
export const ADMIN_NAV: NavSection[] = [
  {
    items: [
      {
        label: 'Dashboard',
        labelKey: 'dashboard',
        to: '/admin',
        icon: LayoutDashboard,
        children: [
          { label: 'Overview dashboard', labelKey: 'overviewDashboard', to: '/admin' },
          {
            label: 'AI Analytics',
            labelKey: 'aiAnalytics',
            to: '/admin/ai-analytics',
            icon: Sparkles,
          },
        ],
      },
      {
        label: 'Reports',
        labelKey: 'reports',
        to: '/admin/reports',
        icon: BarChart3,
        children: [
          { label: 'Program A users', labelKey: 'programAUsers', to: '/admin/reports/program-a' },
          { label: 'Program B users', labelKey: 'programBUsers', to: '/admin/reports/program-b' },
          { label: 'Program C users', labelKey: 'programCUsers', to: '/admin/reports/program-c' },
          { label: 'All learners', labelKey: 'allLearners', to: '/admin/reports/learners' },
          { label: 'Trainers', labelKey: 'trainers', to: '/admin/reports/trainers' },
          {
            label: 'Sessions and attendance',
            labelKey: 'sessionsAttendance',
            to: '/admin/reports/sessions',
          },
          {
            label: 'Assessments and improvement',
            labelKey: 'assessmentsImprovement',
            to: '/admin/reports/assessments',
          },
          {
            label: 'Assessment Results',
            labelKey: 'assessmentResults',
            to: '/admin/reports/assessment-results',
          },
          { label: 'Assignments', labelKey: 'assignments', to: '/admin/reports/assignments' },
          { label: 'Certification', labelKey: 'certification', to: '/admin/reports/certification' },
          { label: 'CPD progress', labelKey: 'cpdProgress', to: '/admin/reports/cpd' },
          { label: 'Approvals', labelKey: 'approvals', to: '/admin/reports/approvals' },
          {
            label: 'External review',
            labelKey: 'externalReview',
            to: '/admin/reports/external-review',
          },
          { label: 'Waitlist', labelKey: 'waitlist', to: '/admin/reports/waitlist' },
          {
            label: 'Locked accounts',
            labelKey: 'lockedAccounts',
            to: '/admin/reports/account-status',
          },
          {
            label: 'Content by language',
            labelKey: 'contentByLanguage',
            to: '/admin/reports/content',
          },
          { label: 'CRM sync status', labelKey: 'crmSync', to: '/admin/reports/crm-sync' },
          {
            label: 'Notifications and exports',
            labelKey: 'notificationsExports',
            to: '/admin/reports/notifications',
          },
        ],
      },
      {
        label: 'Academy Management',
        labelKey: 'academyManagement',
        to: '/admin/manage',
        icon: Settings2,
        children: [
          { label: 'User management', labelKey: 'users', to: '/admin/manage/users' },
          {
            label: 'Trainer management',
            labelKey: 'trainerManagement',
            to: '/admin/manage/trainers',
          },
          { label: 'Programme management', labelKey: 'programmes', to: '/admin/manage/programmes' },
          { label: 'Learning path management', labelKey: 'paths', to: '/admin/manage/paths' },
          {
            label: 'Course and content management',
            labelKey: 'courses',
            to: '/admin/manage/courses',
          },
          { label: 'Session management', labelKey: 'sessions', to: '/admin/manage/sessions' },
          {
            label: 'Assessment and rubric management',
            labelKey: 'assessments',
            to: '/admin/manage/assessments',
          },
          { label: 'Roles and permissions', labelKey: 'roles', to: '/admin/manage/roles' },
          {
            label: 'Integrations and Security',
            labelKey: 'integrations',
            to: '/admin/manage/integrations',
          },
          { label: 'Content Library', labelKey: 'contentLibrary', to: '/admin/manage/content' },
          {
            label: 'Enrolments and Approvals',
            labelKey: 'enrolmentsApprovals',
            to: '/admin/manage/approvals',
          },
          {
            label: 'Certificates and CPD',
            labelKey: 'certificatesCpd',
            to: '/admin/manage/certificates',
          },
          { label: 'Audit and demo reset', labelKey: 'audit', to: '/admin/manage/audit' },
        ],
      },
    ],
  },
]

/** The sections with every item whose `visible` rule fails removed. */
export function visibleNav(sections: NavSection[], ctx: NavContext): NavSection[] {
  const keep = (item: NavItem): NavItem | null => {
    if (item.visible && !item.visible(ctx)) return null
    if (!item.children) return item
    return { ...item, children: item.children.flatMap((c) => keep(c) ?? []) }
  }
  return sections.map((section) => ({
    ...section,
    items: section.items.flatMap((item) => keep(item) ?? []),
  }))
}

export const NAV_BY_ROLE: Record<Role, NavSection[]> = {
  learner: LEARNER_NAV,
  trainer: TRAINER_NAV,
  admin: ADMIN_NAV,
}

export const PORTAL_LABEL: Record<Role, string> = {
  learner: 'Learner',
  trainer: 'Trainer workspace',
  admin: 'Academy admin',
}

export const PORTAL_ICON: Record<Role, LucideIcon> = {
  learner: GraduationCap,
  trainer: Presentation,
  admin: Settings2,
}
