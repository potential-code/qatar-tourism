import type { ProgrammeCode } from '@shared/constants'

type LinkableItem = {
  kind: string
  courseCode: string | null
  scenarioKey?: string | null
  state?: string
}

/** Each programme's one assignment (seed catalogue), so its path step opens it directly. */
const ASSIGNMENT_CODE: Partial<Record<ProgrammeCode, string>> = {
  A: 'A-ASSIGN-1',
  B: 'B-SHORT-1',
}

/** Where a programme's assignment opens: its detail page, or the list if it has none. */
export function assignmentLink(programme: ProgrammeCode): {
  to: string
  search: Record<string, string>
} {
  const code = ASSIGNMENT_CODE[programme]
  return code
    ? { to: `/learner/assignments/${code}`, search: {} }
    : { to: '/learner/assignments', search: { programme } }
}

/**
 * Where a path item lives. Units and assessments open inside the course layout; practice,
 * sessions and assignments belong to other portal pages and are linked, not rebuilt. A baseline
 * not yet taken opens straight on its questions (`start`).
 */
export function itemLink(
  item: LinkableItem,
  programme: ProgrammeCode,
): { to: string; search: Record<string, string> } {
  const search = { programme }
  switch (item.kind) {
    case 'assessment_pre':
      return {
        to: '/learner/learning/assessment/pre',
        search: item.state === 'completed' ? search : { ...search, start: 'true' },
      }
    case 'assessment_post':
      return { to: '/learner/learning/assessment/post', search }
    case 'assessment_formative':
      return { to: '/learner/learning/assessment/formative', search }
    case 'ai_practice':
      return {
        to: '/learner/practice',
        search: item.scenarioKey ? { ...search, scenario: item.scenarioKey } : search,
      }
    case 'session':
      return { to: '/learner/sessions', search }
    case 'assignment':
      return assignmentLink(programme)
    default:
      return item.courseCode
        ? { to: `/learner/learning/${item.courseCode}`, search }
        : { to: '/learner/learning', search }
  }
}

/** Translation keys (learner namespace) per path-item kind; learner screens use these with `t()`. */
export const KIND_KEY = {
  course: 'learning.kind.course',
  assessment_pre: 'learning.kind.assessmentPre',
  assessment_post: 'learning.kind.assessmentPost',
  assessment_formative: 'learning.kind.assessmentFormative',
  ai_practice: 'learning.kind.aiPractice',
  session: 'learning.kind.session',
  assignment: 'learning.kind.assignment',
} as const

/** English labels, for the other portals. */
export const KIND_LABEL: Record<string, string> = {
  course: 'Unit',
  assessment_pre: 'Assessment',
  assessment_post: 'Assessment',
  assessment_formative: 'Quiz',
  ai_practice: 'AI practice',
  session: 'Trainer-led session',
  assignment: 'Assignment',
}
