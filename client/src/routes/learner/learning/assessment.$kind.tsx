import { createFileRoute, notFound } from '@tanstack/react-router'
import { AssessmentPage } from '@/features/assessments/components/AssessmentPage'
import { assessmentSearch } from '@/features/learning/utils/search'

const KINDS = ['pre', 'post', 'formative'] as const

/** An assessment opened from the course menu: it runs inside the course layout, like a unit. */
export const Route = createFileRoute('/learner/learning/assessment/$kind')({
  validateSearch: assessmentSearch,
  beforeLoad: ({ params }) => {
    if (!KINDS.includes(params.kind as (typeof KINDS)[number])) throw notFound()
  },
  component: function CourseAssessmentRoute() {
    const { kind } = Route.useParams()
    return <AssessmentPage key={kind} kind={kind as (typeof KINDS)[number]} inCourse />
  },
})
