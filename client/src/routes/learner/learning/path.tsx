import { createFileRoute } from '@tanstack/react-router'
import { AiPathPage } from '@/features/ai-path/components/AiPathPage'
import { pathSearch } from '@/features/learning/utils/search'

export const Route = createFileRoute('/learner/learning/path')({
  validateSearch: pathSearch,
  component: AiPathPage,
})
