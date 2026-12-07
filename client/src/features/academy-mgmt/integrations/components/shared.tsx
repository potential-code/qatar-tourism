import { Lock } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { tr } from '@/i18n/localised'
import { cn } from '@/lib/utils'
import { StatusPill } from '../../hub/components/StatusPill'

/**
 * A connection or confirmation state ("Connected demo", "To be confirmed") in the active
 * language: `integrations:integ.state.*`, then the seed dictionaries. English is unchanged.
 */
export function useStateLabel(): (state: string) => string {
  const { t, i18n } = useTranslation('integrations')
  return (state: string) => {
    const key = `integ.state.${state}`
    return i18n.exists(key, { ns: 'integrations' })
      ? String(t(key as never))
      : tr(state, i18n.language)
  }
}

/** Connection state as a pill with an icon and a word (never colour alone). */
export function StateBadge({ state }: { state: string }) {
  const label = useStateLabel()
  const tone =
    state === 'Connected demo' ? 'good' : state === 'Test failed' ? 'bad' : ('muted' as const)
  return <StatusPill tone={tone}>{label(state)}</StatusPill>
}

/** A read-only value such as a masked credential. The browser never holds a real secret. */
export function ReadOnlyValue({
  label,
  value,
  hint,
}: {
  label: string
  value: string
  hint?: string
}) {
  return (
    <div className="grid gap-1.5">
      <p className="text-sm font-medium text-ink">{label}</p>
      <p className="flex items-center gap-2 rounded-lg border bg-sand/60 px-3 py-2 font-mono text-sm text-ink/80">
        <Lock aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
        <span dir="ltr" className="break-all">
          {value}
        </span>
      </p>
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

/** A group of checkboxes over a fixed list of values. */
export function CheckGroup({
  legend,
  idPrefix,
  options,
  value,
  onChange,
  error,
  optionLabel,
}: {
  legend: string
  idPrefix: string
  options: readonly string[]
  /** Visible text for an option; the value stays the English code. */
  optionLabel?: (option: string) => string
  value: readonly string[]
  onChange: (next: string[]) => void
  error?: string
}) {
  const { t, i18n } = useTranslation('integrations')
  // Default: category and scope codes (enrolment, learners…) as words in Arabic; English unchanged.
  const label = (option: string) => {
    if (optionLabel) return optionLabel(option)
    if (i18n.language !== 'ar') return option
    const key = `integ.api.options.${option}`
    return i18n.exists(key, { ns: 'integrations' }) ? String(t(key as never)) : tr(option, 'ar')
  }
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-medium text-ink">{legend}</legend>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {options.map((option) => {
          const id = `${idPrefix}-${option}`
          return (
            <div key={option} className="flex items-center gap-2">
              <Checkbox
                id={id}
                checked={value.includes(option)}
                onCheckedChange={(checked) =>
                  onChange(
                    checked === true ? [...value, option] : value.filter((v) => v !== option),
                  )
                }
              />
              <Label htmlFor={id} className="text-sm font-normal capitalize">
                {label(option)}
              </Label>
            </div>
          )
        })}
      </div>
      {error ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {tr(error, i18n.language)}
        </p>
      ) : null}
    </fieldset>
  )
}

/**
 * Field-level messages from a failed save, keyed by field path. The service writes English; the
 * message is shown in the active language through the seed dictionaries.
 */
export function issueMap(error: unknown, lang?: string): Record<string, string> {
  const issues = (error as { details?: { issues?: { path: string; message: string }[] } } | null)
    ?.details?.issues
  return Object.fromEntries((issues ?? []).map((i) => [i.path, tr(i.message, lang)]))
}

export function FieldNote({ id, error }: { id: string; error?: string }) {
  const { i18n } = useTranslation()
  return error ? (
    <p id={`${id}-error`} role="alert" className="text-xs font-medium text-destructive">
      {tr(error, i18n.language)}
    </p>
  ) : null
}

export function Grid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('grid gap-5 md:grid-cols-2', className)}>{children}</div>
}
