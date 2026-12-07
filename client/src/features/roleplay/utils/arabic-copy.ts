import { AR_PRACTICE } from '@shared/content/scenarios-ar'
import { registerArabicCopy } from '@/i18n/localised'
import { ROLEPLAY_AR } from '@/services/roleplay/engine/copy-ar'

// Arabic variants of the scenario, rubric and label copy that the mock services return in
// English. Registered once, so `tr()` finds them wherever a learner screen shows that text.
// ROLEPLAY_AR adds the engine's own copy: feedback, the visitor's branch lines and reactions,
// and the prerecorded demonstration replies.
registerArabicCopy(AR_PRACTICE)
registerArabicCopy(ROLEPLAY_AR)
