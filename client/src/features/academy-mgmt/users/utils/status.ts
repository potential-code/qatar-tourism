import i18n from '@/i18n'
import type { Tone } from '../../hub/components/StatusPill'

export const ACCOUNT_STATUS: Record<string, { label: string; tone: Tone }> = {
  active: { label: 'Active', tone: 'good' },
  invited: { label: 'Invited', tone: 'info' },
  locked: { label: 'Locked', tone: 'warn' },
  suspended: { label: 'Suspended', tone: 'bad' },
}

export const ROLE_LABEL: Record<string, string> = {
  learner: 'Learner',
  trainer: 'Trainer',
  admin: 'Administrator',
}

export const ENROLMENT_TONE: Record<string, Tone> = {
  not_started: 'muted',
  in_progress: 'info',
  awaiting_review: 'warn',
  completed: 'good',
}

/** Label groups under `mgmt:users.*` keyed by code (English values match the labels above). */
type LabelGroup =
  | 'role'
  | 'accountStatus'
  | 'enrolmentStatus'
  | 'organisationType'
  | 'jobFunction'
  | 'seniority'
  | 'experience'
  | 'rsvp'
  | 'attendance'
  | 'submission'
  | 'programme'

/**
 * A code's label in the active language (`mgmt:users.<group>.<code>`), or `fallback` (the raw
 * code by default) when no key exists. Components call it inside a `useTranslation` render, so
 * it follows a language switch.
 */
export function userLabel(group: LabelGroup, code: string, fallback?: string): string
export function userLabel(
  group: LabelGroup,
  code: string | null | undefined,
  fallback?: string,
): string | null
export function userLabel(group: LabelGroup, code: string | null | undefined, fallback?: string) {
  if (!code) return fallback ?? null
  const key = `mgmt:users.${group}.${code}`
  return i18n.exists(key) ? String(i18n.t(key as never)) : (fallback ?? code)
}
