import type { ProgrammeStatus } from '@shared/constants'
import i18n from '@/i18n'

const isArabic = () => (i18n.resolvedLanguage ?? i18n.language) === 'ar'

export const STATUS_LABEL: Record<ProgrammeStatus, string> = {
  draft: 'Draft',
  published: 'Published',
  archived: 'Archived',
}

/** A programme status in the active language (English is `STATUS_LABEL`). */
export function statusLabel(status: ProgrammeStatus): string {
  return isArabic() ? i18n.t(`mgmt:programmes.status.${status}`) : STATUS_LABEL[status]
}

/** "foundationQuiz" → "Foundation quiz"; values rendered as the rule reads. */
export function ruleLabel(key: string) {
  if (isArabic() && i18n.exists(`mgmt:programmes.rules.${key}`)) {
    return String(i18n.t(`mgmt:programmes.rules.${key}` as never))
  }
  const spaced = key.replace(/([A-Z])/g, ' $1').toLowerCase()
  return spaced.charAt(0).toUpperCase() + spaced.slice(1)
}

export function ruleValue(key: string, value: unknown) {
  if (typeof value === 'boolean') {
    if (isArabic()) return i18n.t(value ? 'common:status.yes' : 'common:status.no')
    return value ? 'Yes' : 'No'
  }
  if (typeof value === 'number' && !/required|count/i.test(key)) return `${value}%`
  if (typeof value === 'number') return String(value)
  return String(value)
}
