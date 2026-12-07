import { ArrowRightLeft, CircleMinus, CirclePlus, PencilLine, ShieldCheck } from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { tr } from '@/i18n/localised'
import { usePublishPath } from '../queries/paths.queries'
import type { PathVersion } from '../types'
import type { Change, ChangePart } from '../utils/draft'

const CHANGE_ICON = {
  added: CirclePlus,
  removed: CircleMinus,
  changed: PencilLine,
  moved: ArrowRightLeft,
}

/**
 * Publish with the impact shown first (brief §14: "show the impact and preserve completed
 * equivalents"). Migration is opt-in, needs a reason, and never moves completed enrolments.
 */
export function PublishDialog({
  open,
  onOpenChange,
  pathId,
  draft,
  versions,
  changes,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  pathId: string
  draft: PathVersion
  versions: PathVersion[]
  changes: Change[]
}) {
  const { t, i18n } = useTranslation('integrations')
  const lang = i18n.language
  const publish = usePublishPath(pathId)
  const partLabel = (part: ChangePart) =>
    part.code === 'movedTo'
      ? t('paths.changeDetail.movedTo', { level: part.level, stage: tr(part.stage, lang) })
      : t(`paths.changeDetail.${part.code}`)
  const detailText = (change: Change) =>
    lang === 'ar' && change.parts ? change.parts.map(partLabel).join('، ') : change.detail
  const [note, setNote] = useState('')
  const [migrate, setMigrate] = useState(false)
  const [reason, setReason] = useState('')

  // biome-ignore lint/correctness/useExhaustiveDependencies: prefill the note only when the dialog opens
  useEffect(() => {
    if (open) {
      setNote(changes[0] ? `${changes[0].title}: ${changes[0].detail ?? changes[0].type}` : '')
      setMigrate(false)
      setReason('')
    }
  }, [open])

  const older = versions.filter((v) => v.id !== draft.id)
  const open_ = older.reduce((s, v) => s + v.enrolments.notStarted + v.enrolments.inProgress, 0)
  const completed = older.reduce((s, v) => s + v.enrolments.completed, 0)
  const awaiting = older.reduce((s, v) => s + v.enrolments.awaitingReview, 0)
  const total = older.reduce((s, v) => s + v.enrolments.total, 0)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    publish.mutate(
      { changeNote: note, migrateOpen: migrate, ...(migrate ? { migrationReason: reason } : {}) },
      {
        onSuccess: (result) => {
          toast.success(
            `${t('paths.publish.done', { version: result.version })} ${result.migrated ? t('paths.publish.migrated', { count: result.migrated }) : ''}${t('paths.publish.retained', { count: result.retained })}`,
          )
          onOpenChange(false)
        },
        onError: (error) => toast.error(tr(error.message, lang)),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <form onSubmit={submit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-normal">
              {t('paths.publish.title', { version: draft.version })}
            </DialogTitle>
            <DialogDescription>
              {t('paths.publish.description', { version: draft.version })}
            </DialogDescription>
          </DialogHeader>

          <section aria-labelledby="changes-title" className="grid gap-2">
            <h3 id="changes-title" className="text-sm font-medium">
              {t('paths.publish.changesTitle')}
            </h3>
            {changes.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t('paths.publish.noChanges')}</p>
            ) : (
              <ul className="grid max-h-40 gap-1.5 overflow-y-auto rounded-lg border bg-sand/50 p-3">
                {changes.map((change, i) => {
                  const Icon = CHANGE_ICON[change.type]
                  return (
                    // biome-ignore lint/suspicious/noArrayIndexKey: a change list is static while open
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-teal" />
                      <span>
                        <span className="font-medium capitalize">
                          {t(`paths.changeTypes.${change.type}`)}
                        </span>
                        : {tr(change.title, lang)}
                        {change.detail ? (
                          <span className="text-muted-foreground">
                            {lang === 'ar' ? '، ' : ', '}
                            {detailText(change)}
                          </span>
                        ) : null}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <section aria-labelledby="impact-title" className="grid gap-3">
            <h3 id="impact-title" className="text-sm font-medium">
              {t('paths.publish.impactTitle')}
            </h3>
            <dl className="grid grid-cols-4 gap-2 rounded-xl border bg-card p-3 text-center">
              {(
                [
                  [t('paths.publish.enrolledEarlier'), total],
                  [t('paths.publish.openMigrate'), open_],
                  [t('paths.publish.awaitingStay'), awaiting],
                  [t('paths.publish.completedPreserved'), completed],
                ] as const
              ).map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[11px] text-muted-foreground">{label}</dt>
                  <dd className="font-display text-2xl tabular-nums text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="flex items-start gap-2 rounded-lg bg-teal-mist/70 p-3 text-xs text-teal-deep">
              <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0" />
              {t('paths.publish.preservedNote')}
            </p>
          </section>

          <div className="grid gap-1.5">
            <Label htmlFor="publish-note">{t('paths.publish.note')}</Label>
            <Textarea
              id="publish-note"
              required
              minLength={5}
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <div className="grid gap-3 rounded-xl border p-3">
            <div className="flex items-start gap-3">
              <Checkbox
                id="publish-migrate"
                checked={migrate}
                disabled={open_ === 0}
                onCheckedChange={(v) => setMigrate(v === true)}
              />
              <Label htmlFor="publish-migrate" className="grid gap-0.5 font-normal">
                <span className="font-medium">
                  {t('paths.publish.migrate', { count: open_, version: draft.version })}
                </span>
                <span className="text-xs text-muted-foreground">
                  {t('paths.publish.migrateHint')}
                </span>
              </Label>
            </div>
            {migrate ? (
              <div className="grid gap-1.5">
                <Label htmlFor="publish-reason">{t('paths.publish.migrationReason')}</Label>
                <Textarea
                  id="publish-reason"
                  required
                  minLength={5}
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>
            ) : null}
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              {t('paths.common.cancel')}
            </Button>
            <Button type="submit" disabled={publish.isPending || note.trim().length < 5}>
              {publish.isPending
                ? t('paths.publish.publishing')
                : t('paths.publish.submit', { version: draft.version })}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
