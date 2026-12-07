import type { TFunction } from 'i18next'

/** Time spent, "12 min 16 s"; with `t` (the `content` namespace) in the active language. */
export function secondsLabel(total: number, t?: TFunction<'content'>): string {
  if (t) {
    if (total <= 0) return t('time.zero')
    const m = Math.floor(total / 60)
    const s = total % 60
    if (m === 0) return t('time.seconds', { s })
    return s === 0 ? t('time.minutes', { m }) : t('time.minutesSeconds', { m, s })
  }
  if (total <= 0) return '0 min'
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  if (minutes === 0) return `${seconds} s`
  return seconds === 0 ? `${minutes} min` : `${minutes} min ${seconds} s`
}
