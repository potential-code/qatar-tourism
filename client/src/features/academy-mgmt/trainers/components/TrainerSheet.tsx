import type { ProgrammeCode } from '@shared/constants'
import type { Access } from '@shared/permissions'
import { useQuery } from '@tanstack/react-query'
import { Ban, CalendarDays, CircleCheck, PencilLine, ShieldHalf, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { PersonAvatar } from '@/components/data/PersonAvatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { tr } from '@/i18n/localised'
import { ApiError } from '@/lib/api-error'
import { ErrorPanel } from '../../hub/components/QueryStates'
import { ReasonDialog } from '../../hub/components/ReasonDialog'
import { StatusPill } from '../../hub/components/StatusPill'
import { humanise, qDateTime } from '../../hub/utils/format'
import { trainerDetailQuery, useSetTrainerProgrammes } from '../queries/trainers.queries'
import { TrainerFormDialog } from './TrainerFormDialog'

const ACCESS_TONE: Record<Access, 'good' | 'info' | 'muted' | 'bad'> = {
  authorised: 'good',
  assigned: 'info',
  own: 'info',
  none: 'muted',
}

/** Trainer profile, approved programmes and role-based rights (brief §14 Trainer management). */
export function TrainerSheet({
  trainerId,
  onClose,
}: {
  trainerId: string | null
  onClose: () => void
}) {
  const query = useQuery({ ...trainerDetailQuery(trainerId ?? ''), enabled: Boolean(trainerId) })
  const setProgrammes = useSetTrainerProgrammes(trainerId ?? '')
  const [draft, setDraft] = useState<ProgrammeCode[]>([])
  const [confirm, setConfirm] = useState(false)
  const [editing, setEditing] = useState(false)
  const { t: tx, i18n } = useTranslation('mgmt')
  const lang = i18n.language
  const programmeLabel = (code: ProgrammeCode) => tx('trainers.programme', { code })
  const approved = query.data?.trainer.programmes

  useEffect(() => {
    if (approved) setDraft(approved)
  }, [approved])

  const dirty = approved ? [...draft].sort().join() !== [...approved].sort().join() : false
  const t = query.data?.trainer

  return (
    <Sheet open={Boolean(trainerId)} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
        {query.isPending ? (
          <div className="grid gap-4 p-6">
            <Skeleton className="h-20" />
            <Skeleton className="h-40" />
            <Skeleton className="h-64" />
          </div>
        ) : query.isError ? (
          <div className="p-6">
            <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
          </div>
        ) : t ? (
          <>
            <SheetHeader className="border-b bg-sand/60 p-6">
              <div className="flex items-center gap-4">
                <PersonAvatar
                  name={t.fullName}
                  src={t.avatarPath}
                  className="size-16 text-lg"
                  fallbackClassName="bg-teal font-display text-xl text-white"
                />
                <div className="grid gap-0.5">
                  <SheetTitle className="font-display text-2xl font-normal">
                    {tr(t.fullName, lang)}
                  </SheetTitle>
                  <SheetDescription>
                    {t.code} | {tr(t.headline, lang)}
                  </SheetDescription>
                </div>
              </div>
            </SheetHeader>
            <div className="grid gap-8 p-6">
              <section className="grid gap-3">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 font-medium text-ink">
                    <UserRound className="size-4 text-teal" aria-hidden />{' '}
                    {tx('trainers.sheet.profile')}
                  </h3>
                  <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
                    <PencilLine /> {tx('trainers.sheet.editProfile')}
                  </Button>
                </div>
                <p className="text-sm leading-relaxed text-ink/80">{tr(t.bio, lang)}</p>
                <dl className="grid grid-cols-[120px_1fr] gap-x-3 gap-y-2 text-sm">
                  <dt className="text-muted-foreground">{tx('trainers.sheet.expertise')}</dt>
                  <dd className="flex flex-wrap gap-1">
                    {t.expertise.map((x) => (
                      <Badge key={x} variant="outline">
                        {tr(x, lang)}
                      </Badge>
                    ))}
                  </dd>
                  <dt className="text-muted-foreground">{tx('trainers.sheet.languages')}</dt>
                  <dd>{t.languages.map((l) => tr(l, lang)).join(lang === 'ar' ? '، ' : ', ')}</dd>
                  <dt className="text-muted-foreground">{tx('trainers.sheet.organisation')}</dt>
                  <dd>{tr(t.organisation, lang)}</dd>
                  <dt className="text-muted-foreground">{tx('trainers.sheet.account')}</dt>
                  <dd>{t.email}</dd>
                </dl>
                <p className="rounded-lg bg-maroon-mist px-3 py-2 text-xs text-maroon-deep">
                  {tx('trainers.sheet.fictional')}
                </p>
              </section>

              <section className="grid gap-3">
                <h3 className="flex items-center gap-2 font-medium text-ink">
                  <CircleCheck className="size-4 text-teal" aria-hidden />{' '}
                  {tx('trainers.sheet.approvedProgrammes')}
                </h3>
                <p className="text-sm text-muted-foreground">{tx('trainers.sheet.approvedHelp')}</p>
                <div className="grid gap-2">
                  {(['A', 'B', 'C'] as const).map((code) => (
                    <label
                      key={code}
                      htmlFor={`approve-${code}`}
                      className="flex items-center justify-between rounded-xl border px-4 py-3"
                    >
                      <span className="text-sm font-medium">{programmeLabel(code)}</span>
                      <Switch
                        id={`approve-${code}`}
                        checked={draft.includes(code)}
                        onCheckedChange={(on) =>
                          setDraft(on ? [...draft, code] : draft.filter((p) => p !== code))
                        }
                        aria-label={tx('trainers.sheet.approvedFor', {
                          programme: programmeLabel(code),
                        })}
                      />
                    </label>
                  ))}
                </div>
                <div className="flex justify-end gap-2">
                  {dirty ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => approved && setDraft(approved)}
                    >
                      {tx('trainers.sheet.discard')}
                    </Button>
                  ) : null}
                  <Button size="sm" disabled={!dirty} onClick={() => setConfirm(true)}>
                    {tx('trainers.sheet.saveApprovals')}
                  </Button>
                </div>
              </section>

              <section className="grid gap-3">
                <h3 className="flex items-center gap-2 font-medium text-ink">
                  <ShieldHalf className="size-4 text-teal" aria-hidden />{' '}
                  {tx('trainers.sheet.rightsTitle')}
                </h3>
                <p className="text-sm text-muted-foreground">{tx('trainers.sheet.rightsHelp')}</p>
                <ul className="divide-y rounded-xl border">
                  {query.data.rights.map((r) => (
                    <li
                      key={r.action}
                      className="flex items-center justify-between gap-4 px-4 py-2.5 text-sm"
                    >
                      <div className="grid">
                        <span className="text-ink">{tr(r.label, lang)}</span>
                        <span className="text-xs text-muted-foreground">{tr(r.note, lang)}</span>
                      </div>
                      {r.access === 'none' ? (
                        <StatusPill tone="muted">
                          <Ban className="sr-only" /> {tx('trainers.access.none')}
                        </StatusPill>
                      ) : (
                        <StatusPill tone={ACCESS_TONE[r.access]}>
                          {tx(`trainers.access.${r.access}`)}
                        </StatusPill>
                      )}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="grid gap-3">
                <h3 className="flex items-center gap-2 font-medium text-ink">
                  <CalendarDays className="size-4 text-teal" aria-hidden />{' '}
                  {tx('trainers.sheet.sessions')}
                </h3>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <Stat label={tx('trainers.sheet.sessions')} value={query.data.sessions.length} />
                  <Stat
                    label={tx('trainers.sheet.attendanceRecords')}
                    value={query.data.attendanceRecords}
                  />
                  <Stat
                    label={tx('trainers.sheet.reviewsCompleted')}
                    value={query.data.reviewsCompleted}
                  />
                </div>
                <ul className="grid gap-2">
                  {query.data.sessions.map((s) => (
                    <li
                      key={s.id}
                      className="flex items-center justify-between gap-3 rounded-lg bg-sand/60 px-3 py-2 text-sm"
                    >
                      <div className="grid">
                        <span className="font-medium">{tr(s.title, lang)}</span>
                        <span className="text-xs text-muted-foreground">
                          {tx('trainers.sheet.sessionMeta', {
                            code: s.code,
                            programme: s.programme,
                            date: qDateTime(s.startsAt),
                          })}
                        </span>
                      </div>
                      <StatusPill
                        tone={
                          s.status === 'cancelled'
                            ? 'bad'
                            : s.status === 'completed'
                              ? 'neutral'
                              : 'info'
                        }
                      >
                        {humanise(s.status)}
                      </StatusPill>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
            <ReasonDialog
              open={confirm}
              onOpenChange={setConfirm}
              title={tx('trainers.sheet.changeTitle')}
              description={tx('trainers.sheet.changeDescription', {
                from: approved?.join(', ') || tx('trainers.sheet.none'),
                to: draft.sort().join(', ') || tx('trainers.sheet.none'),
              })}
              confirmLabel={tx('trainers.sheet.saveApprovals')}
              pending={setProgrammes.isPending}
              onConfirm={async (reason) => {
                try {
                  await setProgrammes.mutateAsync({ programmes: draft, reason })
                  toast.success(tx('trainers.sheet.updated'), {
                    description: tx('trainers.sheet.updatedDescription'),
                  })
                  setConfirm(false)
                } catch (e) {
                  toast.error(
                    e instanceof ApiError ? tr(e.message, lang) : tx('trainers.sheet.saveFailed'),
                  )
                }
              }}
            />
            <TrainerFormDialog
              open={editing}
              onOpenChange={setEditing}
              trainerId={t.id}
              initial={{
                fullName: t.fullName,
                headline: t.headline,
                bio: t.bio,
                expertise: t.expertise.join(', '),
                languages: t.languages.join(', '),
                organisation: t.organisation,
              }}
            />
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border p-3">
      <p className="font-display text-2xl tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}
