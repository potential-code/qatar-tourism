import type { ProgrammeCode } from '@shared/constants'
import { type FormEvent, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { tr } from '@/i18n/localised'
import { useOverridePath } from '../queries/paths.queries'
import type { MatchPreview, PathSummary } from '../types'

/** Manual path override with a reason (brief §4, §14). Audited as enrolment.path_override. */
export function OverrideDialog({
  preview,
  programme,
  paths,
  onOpenChange,
}: {
  preview: MatchPreview | null
  programme: ProgrammeCode
  paths: PathSummary[]
  onOpenChange: (open: boolean) => void
}) {
  const { t, i18n } = useTranslation('integrations')
  const lang = i18n.language
  const override = useOverridePath()
  const enrolment = preview?.learner.enrolments.find((e) => e.programme === programme)
  const choices = paths.filter((p) => p.current && p.id !== enrolment?.pathId)
  const [pathId, setPathId] = useState('')
  const [reason, setReason] = useState('')

  // biome-ignore lint/correctness/useExhaustiveDependencies: reset only when a different learner is previewed
  useEffect(() => {
    setPathId(choices[0]?.id ?? '')
    setReason('')
  }, [preview?.learner.learnerCode, programme])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!enrolment) return
    override.mutate(
      { enrolmentId: enrolment.id, pathId, reason },
      {
        onSuccess: () => {
          toast.success(t('paths.override.done'))
          onOpenChange(false)
        },
        onError: (error) => toast.error(tr(error.message, lang)),
      },
    )
  }

  return (
    <Dialog open={Boolean(preview)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={submit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-normal">
              {t('paths.override.title')}
            </DialogTitle>
            <DialogDescription>
              {enrolment
                ? t('paths.override.onPath', {
                    name: tr(preview?.learner.fullName, lang),
                    path: enrolment.pathName
                      ? tr(enrolment.pathName, lang)
                      : t('paths.override.noPath'),
                    version: enrolment.version
                      ? t('paths.common.versionSuffix', { version: enrolment.version })
                      : '',
                  })
                : t('paths.override.notEnrolled', {
                    name: tr(preview?.learner.fullName, lang) ?? t('paths.override.thisLearner'),
                    programme,
                  })}
            </DialogDescription>
          </DialogHeader>
          {enrolment ? (
            <>
              <div className="grid gap-1.5">
                <Label htmlFor="override-path">{t('paths.override.newPath')}</Label>
                <Select value={pathId} onValueChange={setPathId}>
                  <SelectTrigger id="override-path" className="w-full">
                    <SelectValue placeholder={t('paths.override.choosePath')} />
                  </SelectTrigger>
                  <SelectContent>
                    {choices.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {tr(p.name, lang)}
                        {t('paths.common.versionSuffix', { version: p.current?.version })}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="override-reason">{t('paths.override.reason')}</Label>
                <Textarea
                  id="override-reason"
                  required
                  minLength={5}
                  rows={3}
                  value={reason}
                  placeholder={t('paths.override.reasonPlaceholder')}
                  onChange={(e) => setReason(e.target.value)}
                  aria-describedby="override-help"
                />
                <p id="override-help" className="text-xs text-muted-foreground">
                  {t('paths.override.reasonHelp')}
                </p>
              </div>
            </>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              {t('paths.common.cancel')}
            </Button>
            {enrolment ? (
              <Button
                type="submit"
                disabled={override.isPending || !pathId || reason.trim().length < 5}
              >
                {override.isPending ? t('paths.common.saving') : t('paths.override.submit')}
              </Button>
            ) : null}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
