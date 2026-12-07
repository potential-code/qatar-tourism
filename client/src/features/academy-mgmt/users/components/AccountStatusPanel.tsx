import { LockKeyhole, LockKeyholeOpen } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SimulatedTag } from '@/components/layout/SimulatedTag'
import { Button } from '@/components/ui/button'
import { tr } from '@/i18n/localised'
import { Panel } from '../../hub/components/Panel'
import { StatusPill, type Tone } from '../../hub/components/StatusPill'
import { qDateTime } from '../../hub/utils/format'
import { userLabel } from '../utils/status'

const LABEL: Record<string, { label: string; tone: Tone }> = {
  active: { label: 'Active', tone: 'good' },
  locked: { label: 'Locked', tone: 'warn' },
  disabled: { label: 'Disabled', tone: 'bad' },
}

/**
 * Account status (SPEC §5): Active, Locked or Disabled. Kept apart from programme approval,
 * certificate validity and licence status. Lock and Unlock are for administrators; this page is
 * not reachable by trainers, and the service refuses them too. A disabled (suspended) account is
 * reactivated from the header, not here.
 */
export function AccountStatusPanel({
  status,
  lockReason,
  lockedAt,
  lockedBy,
  onToggle,
}: {
  status: string
  lockReason: string | null
  lockedAt: string | null
  lockedBy: string | null
  onToggle: () => void
}) {
  const { t, i18n } = useTranslation('mgmt')
  const state = LABEL[status] ?? { label: status, tone: 'neutral' as const }
  const locked = status === 'locked'
  return (
    <Panel
      title={t('users.status.title')}
      description={t('users.status.description')}
      action={<SimulatedTag label={t('users.status.simulated')} className="whitespace-nowrap" />}
    >
      <div className="grid gap-3 text-sm">
        <p className="flex items-center gap-2">
          <StatusPill tone={state.tone}>
            {userLabel('accountStatus', status, state.label)}
          </StatusPill>
          <span className="text-muted-foreground">
            {status === 'active'
              ? t('users.status.activeNote')
              : locked
                ? t('users.status.lockedNote')
                : t('users.status.disabledNote')}
          </span>
        </p>
        {locked ? (
          <p className="rounded-lg bg-sand px-3 py-2 text-ink-soft">
            <span className="font-medium">{t('users.status.reason')}</span>{' '}
            {tr(lockReason, i18n.language) ?? t('status.notRecorded', { ns: 'common' })}
            <span className="block text-xs text-muted-foreground">
              {lockedBy
                ? t('users.status.lockedAtBy', {
                    date: qDateTime(lockedAt),
                    name: tr(lockedBy, i18n.language),
                  })
                : t('users.status.lockedAt', { date: qDateTime(lockedAt) })}
            </span>
          </p>
        ) : null}
        {status !== 'disabled' ? (
          <div>
            <Button variant={locked ? 'default' : 'outline'} onClick={onToggle}>
              {locked ? <LockKeyholeOpen /> : <LockKeyhole />}
              {locked ? t('users.status.unlock') : t('users.status.lock')}
            </Button>
          </div>
        ) : null}
      </div>
    </Panel>
  )
}
