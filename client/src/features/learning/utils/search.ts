import { z } from 'zod'

/** `?programme=A|B|C` on every learner page: the explicit programme switcher (brief §5). */
export const programmeSearch = z.object({ programme: z.enum(['A', 'B', 'C']).optional() })
export type ProgrammeSearch = z.infer<typeof programmeSearch>

/** `?start=1`: a "Start pre-assessment" button opens the baseline questions directly. */
export const assessmentSearch = programmeSearch.extend({
  start: z.coerce.boolean().optional().catch(undefined),
})

/** `?build=1`: a "Build my learning path" button starts the generator directly. */
export const pathSearch = programmeSearch.extend({
  build: z.coerce.boolean().optional().catch(undefined),
})
