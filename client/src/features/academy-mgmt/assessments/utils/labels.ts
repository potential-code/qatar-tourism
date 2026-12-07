import type { Competency } from '@shared/constants/enums'
import { COMPETENCY_LABELS } from '@shared/content/assessments'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import i18n from '@/i18n'
import { tr } from '@/i18n/localised'
import { activeLocale } from '@/lib/format/qatar-time'

export { COMPETENCY_LABELS }

export const DIFFICULTY_LABELS = { easy: 'Easy', medium: 'Medium', hard: 'Hard' } as const
export const LANGUAGE_LABELS = { en: 'English', ar: 'Arabic' } as const
export const TYPE_LABELS = {
  single: 'Single choice',
  multiple: 'Multiple choice',
  scenario: 'Scenario',
} as const
export const STATUS_LABELS = { draft: 'Draft', published: 'Published' } as const
export const KIND_LABELS = { pre: 'Pre-assessment', post: 'Post-assessment' } as const
export const FEEDBACK_LABELS = {
  immediate: 'Immediately after each answer is saved',
  after_submission: 'After the attempt is submitted',
  after_pass: 'Only after the learner passes',
} as const
export const POLICY_LABELS = { best: 'Best score counts', latest: 'Latest score counts' } as const

export const toOptions = (map: Record<string, string>) =>
  Object.entries(map).map(([value, label]) => ({ value, label }))

/** What gates each assessment today. These come from the programme and path rules, not this page. */
export const PREREQUISITES: Record<string, string> = {
  'A:pre': 'None. The baseline is the first step after enrolment.',
  'B:pre': 'None. The baseline is the first step after enrolment.',
  'A:post':
    'Baseline done, the Level 1 foundation units and quiz (80%), an attended and scored session, and an approved assignment.',
  'B:post': 'Baseline done, the core lessons and one AI practice conversation.',
}

/** `integrations:assess.labels.prerequisites.*` key for each PREREQUISITES entry. */
const PREREQUISITE_KEYS: Record<string, 'none' | 'aPost' | 'bPost'> = {
  'A:pre': 'none',
  'B:pre': 'none',
  'A:post': 'aPost',
  'B:post': 'bPost',
}

/**
 * The label maps above in the active language (same keys). English output is the English maps
 * unchanged; Arabic comes from `integrations:assess.labels.*` and, for competencies, `tr()`.
 */
export function useAssessLabels() {
  const { t, i18n: inst } = useTranslation('integrations')
  const lang = inst.language
  return useMemo(() => {
    const competency = Object.fromEntries(
      Object.entries(COMPETENCY_LABELS).map(([k, v]) => [k, tr(v, lang)]),
    ) as Record<Competency, string>
    return {
      competency,
      difficulty: {
        easy: t('assess.labels.difficulty.easy'),
        medium: t('assess.labels.difficulty.medium'),
        hard: t('assess.labels.difficulty.hard'),
      },
      language: { en: t('assess.labels.language.en'), ar: t('assess.labels.language.ar') },
      type: {
        single: t('assess.labels.type.single'),
        multiple: t('assess.labels.type.multiple'),
        scenario: t('assess.labels.type.scenario'),
      },
      status: {
        draft: t('assess.labels.status.draft'),
        published: t('assess.labels.status.published'),
      },
      kind: { pre: t('assess.labels.kind.pre'), post: t('assess.labels.kind.post') },
      kindShort: { pre: t('assess.labels.kindShort.pre'), post: t('assess.labels.kindShort.post') },
      feedback: {
        immediate: t('assess.labels.feedback.immediate'),
        after_submission: t('assess.labels.feedback.after_submission'),
        after_pass: t('assess.labels.feedback.after_pass'),
      },
      policy: { best: t('assess.labels.policy.best'), latest: t('assess.labels.policy.latest') },
      prerequisite: (key: string) => {
        const k = PREREQUISITE_KEYS[key]
        return k ? t(`assess.labels.prerequisites.${k}`) : PREREQUISITES[key]
      },
    }
  }, [t, lang])
}

export const instant = (iso: string | null) =>
  iso
    ? new Intl.DateTimeFormat(activeLocale(), {
        timeZone: 'Asia/Qatar',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date(iso))
    : String(i18n.t('assess.labels.notYet', { ns: 'integrations' }))
