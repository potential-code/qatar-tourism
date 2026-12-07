import type { Role } from '@shared/roles'
import { ENROLMENT_STATUS_LABELS } from '@shared/schemas/admin-labels'
import { useQuery } from '@tanstack/react-query'
import { BookPlus, Mail, PencilLine, ShieldCheck, UserRoundCheck, UserRoundX } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { PersonAvatar } from '@/components/data/PersonAvatar'
import { SimulatedTag } from '@/components/layout/SimulatedTag'
import { Reveal } from '@/components/motion/Reveal'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AdminLearnerRecord } from '@/features/learner-record/components/AdminLearnerRecord'
import { tr } from '@/i18n/localised'
import { ApiError } from '@/lib/api-error'
import { Field } from '../../hub/components/Field'
import { ManagePage } from '../../hub/components/ManagePage'
import { OptionSelect } from '../../hub/components/OptionSelect'
import { Panel } from '../../hub/components/Panel'
import { ErrorPanel } from '../../hub/components/QueryStates'
import { ReasonDialog } from '../../hub/components/ReasonDialog'
import { StatusPill } from '../../hub/components/StatusPill'
import { qDate } from '../../hub/utils/format'
import {
  useChangeRole,
  useInvite,
  userDetailQuery,
  useSetLocked,
  useSetSuspended,
} from '../queries/users.queries'
import { ACCOUNT_STATUS, ENROLMENT_TONE, ROLE_LABEL, userLabel } from '../utils/status'
import { AccountStatusPanel } from './AccountStatusPanel'
import { EnrolDialog } from './EnrolDialog'
import { LearnerFormDialog } from './LearnerFormDialog'
import { AssessmentHistory, BookingHistory, SubmissionHistory } from './UserHistoryTables'
import { UserTimeline } from './UserTimeline'

const fail = (error: unknown, fallback: string, lang: string) =>
  toast.error(error instanceof ApiError ? tr(error.message, lang) : fallback)

export function UserDetailPage({ userId }: { userId: string }) {
  const { t, i18n } = useTranslation('mgmt')
  const lang = i18n.language
  const query = useQuery(userDetailQuery(userId))
  const invite = useInvite(userId)
  const suspension = useSetSuspended(userId)
  const lockChange = useSetLocked(userId)
  const roleChange = useChangeRole(userId)
  const [dialog, setDialog] = useState<null | 'edit' | 'enrol' | 'suspend' | 'role' | 'lock'>(null)
  const [nextRole, setNextRole] = useState<Role>('learner')

  if (query.isPending)
    return (
      <div className="grid gap-6">
        <Skeleton className="h-24 rounded-xl" />
        <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
          <Skeleton className="h-[480px] rounded-xl" />
          <Skeleton className="h-[480px] rounded-xl" />
        </div>
      </div>
    )
  if (query.isError) return <ErrorPanel error={query.error} onRetry={() => query.refetch()} />

  const { account, profile, enrolments } = query.data
  const status = ACCOUNT_STATUS[account.status] ?? {
    label: account.status,
    tone: 'neutral' as const,
  }
  const suspended = account.status === 'suspended'
  const locked = account.status === 'locked'
  const isLearner = account.role === 'learner'

  const name = tr(account.name, lang)
  const notSpecified = t('users.list.notSpecified')

  return (
    <ManagePage
      title={name}
      crumbs={[{ label: t('users.list.title'), to: '/admin/manage/users' }, { label: name }]}
      description={
        <span className="flex flex-wrap items-center gap-2">
          <span className="tabular-nums">
            {profile?.learnerCode ?? t('users.list.staffAccount')}
          </span>
          <span aria-hidden>|</span>
          {userLabel('role', account.role)}
          <StatusPill tone={status.tone}>
            {userLabel('accountStatus', account.status, status.label)}
          </StatusPill>
        </span>
      }
      actions={
        <>
          {isLearner ? (
            <>
              <Button variant="outline" onClick={() => setDialog('edit')}>
                <PencilLine /> {t('actions.edit', { ns: 'common' })}
              </Button>
              <Button
                variant="outline"
                disabled={invite.isPending}
                onClick={async () => {
                  try {
                    const r = await invite.mutateAsync()
                    toast.success(
                      r.created ? t('users.detail.inviteAdded') : t('users.detail.inviteExists'),
                      {
                        description: r.created
                          ? t('users.detail.demoEmailBody')
                          : t('users.detail.inviteExistsBody'),
                      },
                    )
                  } catch (e) {
                    fail(e, t('users.detail.inviteFailed'), lang)
                  }
                }}
              >
                <Mail /> {t('users.detail.invite')}
              </Button>
              <Button variant="outline" onClick={() => setDialog('enrol')}>
                <BookPlus /> {t('users.detail.enrol')}
              </Button>
            </>
          ) : null}
          <Button variant="outline" onClick={() => setDialog('role')}>
            <ShieldCheck /> {t('users.detail.role')}
          </Button>
          {isLearner ? (
            <Button
              variant={suspended ? 'default' : 'secondary'}
              onClick={() => setDialog('suspend')}
            >
              {suspended ? <UserRoundCheck /> : <UserRoundX />}
              {suspended ? t('users.detail.reactivate') : t('users.detail.suspend')}
            </Button>
          ) : null}
        </>
      }
    >
      <div className="grid items-start gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <div className="grid gap-6">
          <Reveal>
            <Panel bodyClassName="p-0">
              <div className="flex items-center gap-4 bg-gradient-to-br from-teal-deep to-teal px-6 py-6 text-white">
                <PersonAvatar
                  name={account.name}
                  src={account.image}
                  tone="glass"
                  className="size-14 border-2 border-white/30 text-lg"
                  fallbackClassName="font-display"
                />
                <div className="grid min-w-0">
                  <p className="truncate font-display text-xl">{name}</p>
                  <p className="text-sm text-white/75">
                    {tr(profile?.jobTitle, lang) ?? userLabel('role', account.role)}
                  </p>
                </div>
              </div>
              <dl className="grid gap-4 p-6 text-sm">
                <Row label={t('users.detail.fieldEmail')} value={account.email} />
                <Row
                  label={t('users.detail.fieldOrganisation')}
                  value={tr(profile?.organisationName, lang) ?? notSpecified}
                />
                <Row
                  label={t('users.detail.fieldOrganisationType')}
                  value={userLabel('organisationType', profile?.organisationType) ?? notSpecified}
                />
                <Row
                  label={t('users.detail.fieldJobFunction')}
                  value={userLabel('jobFunction', profile?.jobFunction) ?? notSpecified}
                />
                <Row
                  label={t('users.detail.fieldSeniority')}
                  value={userLabel('seniority', profile?.seniority) ?? notSpecified}
                />
                <Row
                  label={t('users.detail.fieldExperience')}
                  value={userLabel('experience', profile?.experience) ?? notSpecified}
                />
                <Row
                  label={t('users.detail.fieldRegistered')}
                  value={qDate(profile?.registeredAt ?? account.createdAt)}
                />
                <Row
                  label={t('users.detail.fieldProfile')}
                  value={
                    profile
                      ? t('users.detail.profileValue', {
                          state:
                            profile.status === 'complete'
                              ? t('users.detail.profileComplete')
                              : t('users.detail.profileDraft'),
                          percent: profile.completeness,
                        })
                      : t('users.detail.noProfile')
                  }
                />
              </dl>
              <p className="border-t px-6 py-3 text-xs text-muted-foreground">
                {t('users.detail.fictionalNote')}
              </p>
            </Panel>
          </Reveal>
          {isLearner && profile ? (
            <Reveal delay={0.03}>
              <AccountStatusPanel
                status={profile.accountStatus}
                lockReason={profile.lockReason}
                lockedAt={profile.lockedAt}
                lockedBy={profile.lockedBy}
                onToggle={() => setDialog('lock')}
              />
            </Reveal>
          ) : null}
          <Reveal delay={0.05}>
            <Panel
              title={t('users.detail.enrolmentsTitle')}
              description={t('users.detail.enrolmentsDescription')}
            >
              {enrolments.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t('users.detail.noEnrolments')}</p>
              ) : (
                <ul className="grid gap-4">
                  {enrolments.map((e) => (
                    <li key={e.id} className="grid gap-2 rounded-xl border p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium text-ink">
                          {t('users.programme.code', { code: e.programme })}
                        </p>
                        <StatusPill tone={ENROLMENT_TONE[e.status] ?? 'neutral'}>
                          {userLabel(
                            'enrolmentStatus',
                            e.status,
                            ENROLMENT_STATUS_LABELS[e.status],
                          )}
                        </StatusPill>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {tr(e.path, lang) ?? t('users.detail.noPath')}
                      </p>
                      <div className="flex items-center gap-3">
                        <Progress
                          value={e.progress}
                          className="h-1.5"
                          aria-label={t('users.programme.progress', { code: e.programme })}
                        />
                        <span className="text-xs tabular-nums text-muted-foreground">
                          {e.progress}%
                        </span>
                      </div>
                      {e.assignmentReason ? (
                        <p className="text-xs text-muted-foreground">
                          {tr(e.assignmentReason, lang)}
                        </p>
                      ) : null}
                      {e.overrideReason ? (
                        <p className="text-xs text-maroon">
                          {t('users.detail.override', { reason: tr(e.overrideReason, lang) })}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </Reveal>
        </div>

        <Reveal delay={0.08}>
          <Panel bodyClassName="p-0">
            <Tabs defaultValue="timeline">
              <div className="flex items-center justify-between gap-4 border-b px-6 py-3">
                <TabsList>
                  <TabsTrigger value="timeline">{t('users.detail.tabTimeline')}</TabsTrigger>
                  <TabsTrigger value="assessments">{t('users.detail.tabAssessments')}</TabsTrigger>
                  <TabsTrigger value="bookings">{t('users.detail.tabBookings')}</TabsTrigger>
                  <TabsTrigger value="submissions">{t('users.detail.tabSubmissions')}</TabsTrigger>
                </TabsList>
                <SimulatedTag
                  label={t('users.detail.demoEmailsSimulated')}
                  className="whitespace-nowrap"
                />
              </div>
              <TabsContent value="timeline" className="max-h-[720px] overflow-y-auto p-4">
                <UserTimeline entries={query.data.timeline} />
              </TabsContent>
              <TabsContent value="assessments" className="p-2">
                <AssessmentHistory rows={query.data.assessments} />
              </TabsContent>
              <TabsContent value="bookings" className="p-2">
                <BookingHistory rows={query.data.bookings} />
              </TabsContent>
              <TabsContent value="submissions" className="p-6">
                <SubmissionHistory rows={query.data.submissions} />
              </TabsContent>
            </Tabs>
          </Panel>
        </Reveal>
      </div>
      {isLearner ? <AdminLearnerRecord userId={userId} /> : null}

      {isLearner ? (
        <>
          <LearnerFormDialog
            open={dialog === 'edit'}
            onOpenChange={(o) => setDialog(o ? 'edit' : null)}
            userId={userId}
            initial={{
              name: account.name,
              email: account.email,
              organisationId: profile?.organisationId ?? null,
              jobTitle: profile?.jobTitle ?? '',
              jobFunction: profile?.jobFunction ?? null,
              seniority: profile?.seniority ?? null,
              experience: profile?.experience ?? null,
            }}
          />
          <EnrolDialog
            userId={userId}
            enrolled={enrolments.map((e) => e.programme)}
            open={dialog === 'enrol'}
            onOpenChange={(o) => setDialog(o ? 'enrol' : null)}
          />
          <ReasonDialog
            open={dialog === 'lock'}
            onOpenChange={(o) => setDialog(o ? 'lock' : null)}
            title={locked ? t('users.detail.unlockTitle') : t('users.detail.lockTitle')}
            description={locked ? t('users.detail.unlockBody') : t('users.detail.lockBody')}
            confirmLabel={locked ? t('users.detail.unlockTitle') : t('users.detail.lockTitle')}
            destructive={!locked}
            pending={lockChange.isPending}
            onConfirm={async (reason) => {
              try {
                const r = await lockChange.mutateAsync({ lock: !locked, reason })
                toast.success(
                  r.accountStatus === 'locked'
                    ? t('users.detail.lockedToast')
                    : t('users.detail.unlockedToast'),
                  {
                    description:
                      r.accountStatus === 'locked'
                        ? t('users.detail.lockedToastBody')
                        : t('users.detail.unlockedToastBody'),
                  },
                )
                setDialog(null)
              } catch (e) {
                fail(e, t('users.detail.lockFailed'), lang)
              }
            }}
          />
          <ReasonDialog
            open={dialog === 'suspend'}
            onOpenChange={(o) => setDialog(o ? 'suspend' : null)}
            title={suspended ? t('users.detail.reactivateTitle') : t('users.detail.suspendTitle')}
            description={
              suspended ? t('users.detail.reactivateBody') : t('users.detail.suspendBody')
            }
            confirmLabel={
              suspended ? t('users.detail.reactivate') : t('users.detail.suspendConfirm')
            }
            destructive={!suspended}
            pending={suspension.isPending}
            onConfirm={async (reason) => {
              try {
                const r = await suspension.mutateAsync({ suspend: !suspended, reason })
                toast.success(
                  r.suspended
                    ? t('users.detail.suspendedToast')
                    : t('users.detail.reactivatedToast'),
                  {
                    description: r.suspended
                      ? t('users.detail.sessionsSignedOut', { count: r.sessionsRevoked })
                      : t('users.detail.auditRecorded'),
                  },
                )
                setDialog(null)
              } catch (e) {
                fail(e, t('users.detail.changeFailed'), lang)
              }
            }}
          />
        </>
      ) : null}
      <ReasonDialog
        open={dialog === 'role'}
        onOpenChange={(o) => {
          setDialog(o ? 'role' : null)
          if (o) setNextRole(account.role as Role)
        }}
        title={t('users.detail.roleTitle')}
        description={t('users.detail.roleBody')}
        confirmLabel={t('users.detail.roleTitle')}
        pending={roleChange.isPending}
        onConfirm={async (reason) => {
          try {
            await roleChange.mutateAsync({ role: nextRole, reason })
            toast.success(t('users.detail.roleChanged', { role: userLabel('role', nextRole) }))
            setDialog(null)
          } catch (e) {
            fail(e, t('users.detail.roleFailed'), lang)
          }
        }}
      >
        <Field id="role-select" label={t('users.detail.role')}>
          <OptionSelect
            id="role-select"
            value={nextRole}
            onChange={(v) => v && setNextRole(v as Role)}
            options={Object.keys(ROLE_LABEL).map((value) => ({
              value,
              label: userLabel('role', value),
            }))}
          />
        </Field>
      </ReasonDialog>
    </ManagePage>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[140px_1fr] gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words text-ink">{value}</dd>
    </div>
  )
}
