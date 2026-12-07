import { useMutation } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { tr } from '@/i18n/localised'
import type { ProgrammeLetter } from '@/services/crm/mapping'
import { retryCrmEvent } from '@/services/crm.service'
import {
  previewResolveMapping,
  type ResolvePreview,
  resolveCrmMapping,
} from '@/services/crm-mapping.service'
import { Field } from '../../../hub/components/Field'
import { OptionSelect } from '../../../hub/components/OptionSelect'
import { errorMessage, useIntegrationMutation } from '../../queries/integrations.queries'

const LETTERS = ['A', 'B', 'C'] as const

/** Select the programme, preview the mapping change, save it, then retry the event. */
export function ResolveMappingDialog({
  eventId,
  crmCode,
  onClose,
}: {
  eventId: string | null
  crmCode: string
  onClose: () => void
}) {
  const { t, i18n } = useTranslation(['integrations', 'common'])
  const lang = i18n.language
  const PROGRAMMES = LETTERS.map((letter) => ({
    value: letter,
    label: t('crm.resolve.programme', { letter }),
  }))
  const [programme, setProgramme] = useState<ProgrammeLetter | null>(null)
  const [preview, setPreview] = useState<ResolvePreview | null>(null)
  const [saved, setSaved] = useState(false)
  const [outcome, setOutcome] = useState<string | null>(null)

  useEffect(() => {
    if (eventId) {
      setProgramme(null)
      setPreview(null)
      setSaved(false)
      setOutcome(null)
    }
  }, [eventId])

  const previewMutation = useMutation({
    mutationFn: (p: ProgrammeLetter) => previewResolveMapping(eventId ?? '', p),
    onSuccess: setPreview,
  })
  const apply = useIntegrationMutation(
    (p: ProgrammeLetter) => resolveCrmMapping(eventId ?? '', p),
    t('crm.resolve.saved'),
  )
  const retry = useIntegrationMutation(() => retryCrmEvent(eventId ?? ''))

  return (
    <Dialog open={eventId !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal">
            {t('crm.resolve.title')}
          </DialogTitle>
          <DialogDescription>
            {t('crm.resolve.description', { code: crmCode, id: eventId ?? '' })}
          </DialogDescription>
        </DialogHeader>
        <Field id="resolve-programme" label={t('crm.resolve.programmeFor', { code: crmCode })}>
          <OptionSelect
            id="resolve-programme"
            value={programme}
            placeholder={t('crm.resolve.placeholder')}
            onChange={(v) => {
              const next = v as ProgrammeLetter | null
              setProgramme(next)
              setSaved(false)
              setOutcome(null)
              if (next) previewMutation.mutate(next)
            }}
            options={PROGRAMMES}
          />
        </Field>
        {previewMutation.isError ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            {tr(errorMessage(previewMutation.error), lang)}
          </p>
        ) : null}
        {preview ? (
          <div className="grid gap-2 rounded-xl border bg-sand/50 p-4 text-sm" aria-live="polite">
            <p className="font-medium text-ink">{t('crm.resolve.preview')}</p>
            <p>
              <span className="text-muted-foreground">{t('crm.resolve.before')}</span>
              <span className="font-mono text-xs">{tr(preview.before, lang)}</span>
            </p>
            <p>
              <span className="text-muted-foreground">{t('crm.resolve.after')}</span>
              <span className="font-mono text-xs">{tr(preview.after, lang)}</span>
            </p>
            <p>{tr(preview.effect, lang)}</p>
            {preview.alsoFixes.length > 0 ? (
              <p className="text-muted-foreground">
                {t('crm.resolve.alsoUnblocks', {
                  ids: preview.alsoFixes.join(lang === 'ar' ? '، ' : ', '),
                })}
              </p>
            ) : null}
          </div>
        ) : null}
        {outcome ? (
          <p
            role="status"
            className="rounded-lg border border-success/25 bg-success/10 px-4 py-3 text-sm text-ink"
          >
            {tr(outcome, lang)}
          </p>
        ) : null}
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            {t('common:actions.close')}
          </Button>
          <Button
            variant="outline"
            disabled={!programme || !preview || saved || apply.isPending}
            onClick={() =>
              programme && apply.mutate(programme, { onSuccess: () => setSaved(true) })
            }
          >
            {apply.isPending ? t('crm.resolve.saving') : t('crm.resolve.save')}
          </Button>
          <Button
            disabled={!saved || retry.isPending}
            onClick={() => retry.mutate(undefined, { onSuccess: (r) => setOutcome(r.message) })}
          >
            {t('crm.resolve.retry')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
