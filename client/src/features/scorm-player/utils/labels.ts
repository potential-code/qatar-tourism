import type { TFunction } from 'i18next'

/** A SCORM/xAPI status value ("not attempted", "passed") in the active language. */
export function cmiLabel(t: TFunction<'content'>, value: string): string {
  return t(`cmi.${value}` as never, { defaultValue: value } as never) as unknown as string
}
