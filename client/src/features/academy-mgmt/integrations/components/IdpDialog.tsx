import { Fingerprint } from 'lucide-react'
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
import type { IdpAssertion } from '@/services/sso-test.service'

/**
 * The mock identity-provider step. It is styled as a separate sign-in page so the presenter can
 * show the hand-off; every control here is simulated and nothing leaves the browser.
 */
export function IdpDialog({
  open,
  onOpenChange,
  assertion,
  pending,
  onChoose,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  assertion: IdpAssertion | null
  pending: boolean
  onChoose: (outcome: 'approve' | 'fail') => void
}) {
  const { t, i18n } = useTranslation('integrations')
  const { t: tc } = useTranslation()
  const name = assertion ? tr(assertion.displayName, i18n.language) : undefined
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0 sm:max-w-md">
        <div className="bg-slate-900 px-6 py-5 text-white">
          <p className="flex items-center gap-2 text-xs tracking-wide text-white/70 uppercase">
            <Fingerprint aria-hidden className="size-4" />
            {assertion ? tr(assertion.providerName, i18n.language) : t('integ.idp.provider')}
          </p>
          <DialogHeader className="mt-2 text-start">
            <DialogTitle className="text-xl font-normal text-white">
              {t('integ.idp.title')}
            </DialogTitle>
            <DialogDescription className="text-white/70">
              {t('integ.idp.description', { protocol: assertion?.protocol ?? 'SAML' })}
            </DialogDescription>
          </DialogHeader>
        </div>
        <div className="grid gap-4 px-6 py-5">
          <div className="grid gap-1 rounded-lg border bg-sand/60 p-4 text-sm">
            <p className="font-medium text-ink">{name}</p>
            <p className="text-muted-foreground">{assertion?.email}</p>
            <p className="text-xs text-muted-foreground">
              {t('integ.idp.group', { groups: assertion?.groups.join(', ') })}
            </p>
          </div>
          <p className="text-xs text-muted-foreground">{t('integ.idp.continuing')}</p>
        </div>
        <DialogFooter className="px-6 pb-5">
          <Button variant="ghost" disabled={pending} onClick={() => onOpenChange(false)}>
            {tc('actions.cancel')}
          </Button>
          <Button variant="outline" disabled={pending} onClick={() => onChoose('fail')}>
            {t('integ.idp.simulateFail')}
          </Button>
          <Button disabled={pending} onClick={() => onChoose('approve')}>
            {pending
              ? t('integ.idp.checking')
              : t('integ.idp.continueAs', { name: name?.split(' ')[0] ?? t('integ.idp.learner') })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
