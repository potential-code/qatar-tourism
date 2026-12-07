import i18n from '@/i18n'

/** Plain-language completion mapping for a course's machine-readable rule (brief §7, §14). */
export function describeRule(rule: Record<string, unknown>): string {
  const n = (key: string) => Number(rule[key])
  switch (rule.type) {
    case 'video_watched':
      return i18n.t('mgmt:courses.rule.video_watched', { percent: n('percent') })
    case 'package_reports_completion':
      return i18n.t('mgmt:courses.rule.package_reports_completion')
    case 'formative_questions':
      return i18n.t('mgmt:courses.rule.formative_questions', { questions: n('questions') })
    case 'module_quiz':
      return i18n.t('mgmt:courses.rule.module_quiz', { minPercent: n('minPercent') })
    case 'resource_and_exercise':
      return i18n.t('mgmt:courses.rule.resource_and_exercise', {
        wordsMin: n('wordsMin'),
        wordsMax: n('wordsMax'),
      })
    case 'session_attended_and_scored':
      return i18n.t('mgmt:courses.rule.session_attended_and_scored', { minScore: n('minScore') })
    case 'preview_viewed':
      return i18n.t('mgmt:courses.rule.preview_viewed')
    default:
      return i18n.t('mgmt:courses.rule.custom')
  }
}

export const FORMAT_LABEL: Record<string, string> = {
  video: 'Video',
  interactive: 'Interactive',
  resource: 'Resource',
  session: 'Trainer-led session',
  preview: 'Preview',
}

export const PACKAGE_LABEL: Record<string, string> = {
  video: 'Video',
  scorm_2004: 'SCORM 2004',
  scorm_12: 'SCORM 1.2',
  html_preview: 'HTML preview',
  resource: 'Resource',
}

/** A course format in the active language; unknown formats fall back to English. */
export function formatLabel(format: string): string {
  const key = `mgmt:courses.format.${format}`
  return i18n.exists(key) ? String(i18n.t(key as never)) : (FORMAT_LABEL[format] ?? format)
}

/** A content package type in the active language; unknown types show the raw type. */
export function packageLabel(type: string): string {
  const key = `mgmt:courses.package.${type}`
  return i18n.exists(key) ? String(i18n.t(key as never)) : (PACKAGE_LABEL[type] ?? type)
}
