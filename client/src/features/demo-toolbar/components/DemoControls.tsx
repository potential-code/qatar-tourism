import { ROLE_HOME, type Role } from '@shared/roles'
import type { FacilitatorTarget } from '@shared/schemas/profile-account'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import {
  ArrowLeftRight,
  ChevronDown,
  GraduationCap,
  Loader2,
  RotateCcw,
  Shield,
  UserRound,
} from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { PersonAvatar } from '@/components/data/PersonAvatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useRefreshSession, useSession } from '@/hooks/useSession'
import { tr } from '@/i18n/localised'
import {
  type FacilitatorTargetView,
  facilitatorQuery,
  useDemoReset,
  useFacilitatorSwitch,
} from '../queries/facilitator.queries'

const ICON: Record<string, typeof UserRound> = {
  learner: UserRound,
  trainer: GraduationCap,
  admin: Shield,
}

/**
 * Demo controls in the portal top bar (brief §3 demo toolbar, EMAIL "reset mechanism"): switch
 * portal to any seeded demo account, and reset the demo snapshot, without first signing in as
 * the administrator. A presenter aid, logged in DEVIATIONS.md (7 Dec 2026).
 */
export function DemoControls() {
  const { t, i18n } = useTranslation('notifications')
  const { session, role } = useSession()
  const userId = session?.user.id
  const { data } = useQuery({ ...facilitatorQuery(userId ?? ''), enabled: Boolean(userId) })
  const switchTo = useFacilitatorSwitch()
  const reset = useDemoReset()
  const queryClient = useQueryClient()
  const refreshSession = useRefreshSession()
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)

  if (!userId || !data?.active) return null

  async function choose(target: FacilitatorTargetView) {
    try {
      const result = await switchTo.mutateAsync(target.key as FacilitatorTarget)
      // The next user must not see the previous user's cached data.
      queryClient.clear()
      await refreshSession()
      toast.success(t('demoControls.switched', { name: tr(result.name, i18n.language) }))
      router.history.push(ROLE_HOME[result.role as Role] ?? '/')
    } catch {
      toast.error(t('demoControls.switchFailed'))
    }
  }

  async function doReset() {
    try {
      const result = await reset.mutateAsync()
      setConfirming(false)
      queryClient.clear()
      await refreshSession()
      if (result.signedOut) {
        toast.success(t('demoControls.resetSignedOut'))
        router.history.push('/login')
        return
      }
      toast.success(t('demoControls.resetDone'))
      router.history.push(role ? ROLE_HOME[role as Role] : '/')
    } catch {
      toast.error(t('demoControls.resetFailed'))
    }
  }

  const groups = [
    { label: t('demoControls.learners'), role: 'learner' },
    { label: t('demoControls.trainers'), role: 'trainer' },
    { label: t('demoControls.admin'), role: 'admin' },
  ].map((g) => ({ ...g, items: data.targets.filter((x) => x.role === g.role) }))

  return (
    <div className="flex items-center gap-1.5">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 rounded-full border-maroon/20 text-maroon-deep"
          >
            {switchTo.isPending ? (
              <Loader2 aria-hidden className="animate-spin" />
            ) : (
              <ArrowLeftRight aria-hidden />
            )}
            <span className="sr-only lg:not-sr-only">{t('demoControls.switchPortal')}</span>
            <ChevronDown aria-hidden className="size-3.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="max-h-[70dvh] w-80 overflow-y-auto">
          <DropdownMenuLabel className="grid gap-0.5">
            <span className="font-medium">{t('demoControls.switchPortal')}</span>
            <span className="text-xs font-normal text-muted-foreground">
              {t('demoControls.switchHint')}
            </span>
          </DropdownMenuLabel>
          {groups.map((group) =>
            group.items.length > 0 ? (
              <DropdownMenuGroup key={group.role}>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                  {group.label}
                </DropdownMenuLabel>
                {group.items.map((target) => {
                  const Icon = ICON[target.role] ?? UserRound
                  const current = target.name === session?.user.name
                  return (
                    <DropdownMenuItem
                      key={target.key}
                      disabled={current || switchTo.isPending}
                      onSelect={() => void choose(target)}
                      className="items-start gap-3 py-2"
                    >
                      {target.image ? (
                        <PersonAvatar name={target.name} src={target.image} className="size-8" />
                      ) : (
                        <Icon aria-hidden className="mt-0.5 text-teal" />
                      )}
                      <span className="grid gap-0.5">
                        <span className="font-medium">
                          {tr(target.name, i18n.language)}
                          {target.code ? (
                            <span className="ms-1.5 text-xs text-muted-foreground">
                              {target.code}
                            </span>
                          ) : null}
                          {current ? (
                            <span className="ms-1.5 text-xs text-teal">
                              {t('demoControls.current')}
                            </span>
                          ) : null}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {tr(target.description, i18n.language)}
                        </span>
                      </span>
                    </DropdownMenuItem>
                  )
                })}
              </DropdownMenuGroup>
            ) : null,
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <Button
        variant="outline"
        size="sm"
        className="h-9 gap-1.5 rounded-full border-maroon/20 text-maroon-deep"
        onClick={() => setConfirming(true)}
      >
        <RotateCcw aria-hidden />
        <span className="sr-only lg:not-sr-only">{t('demoControls.reset')}</span>
      </Button>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t('demoControls.resetTitle')}
        description={t('demoControls.resetBody')}
        confirmLabel={t('demoControls.reset')}
        pending={reset.isPending}
        onConfirm={() => void doReset()}
      />
    </div>
  )
}
