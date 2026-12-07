import i18next from 'i18next'
import { tr } from '@/i18n/localised'

/**
 * A mock-service error message (always English) in the active language, when a dictionary has
 * it. Call during render or in an event handler; unknown messages stay English.
 */
export const errorText = (message: string) => tr(message, i18next.language)
