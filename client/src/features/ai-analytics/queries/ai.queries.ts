import { queryOptions, useMutation } from '@tanstack/react-query'
import * as aiAnalytics from '@/services/ai-analytics.service'

/** The suggested prompts in the language; the language is part of the key. */
export const promptsQuery = (lang: string) =>
  queryOptions({
    queryKey: ['ai-analytics', 'prompts', lang] as const,
    queryFn: () => aiAnalytics.listPrompts(lang),
    staleTime: Number.POSITIVE_INFINITY,
  })

/**
 * Asks the read-only Demo analytics assistant one question. The answer is written in `lang`
 * (generated prose); the mutation key carries the language.
 */
export function useAsk(lang: string) {
  return useMutation({
    mutationKey: ['ai-analytics', 'ask', lang] as const,
    mutationFn: (question: string) => aiAnalytics.ask({ question, lang }),
  })
}
