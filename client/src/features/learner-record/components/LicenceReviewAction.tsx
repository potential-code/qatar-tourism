import { LICENCE_STATUSES, type LicenceStatus } from '@shared/constants'
import { SendHorizontal } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Field } from '@/features/academy-mgmt/hub/components/Field'
import { OptionSelect } from '@/features/academy-mgmt/hub/components/OptionSelect'
import { ReasonDialog } from '@/features/academy-mgmt/hub/components/ReasonDialog'
import { errorText } from '@/features/learning/utils/errorText'
import { ApiError } from '@/lib/api-error'
import { codeLabel } from '@/lib/format/labels'
import type { LicenceView } from '@/services/licence.service'
import { useRequestLicenceReview } from '../queries/record.queries'

const englishStatus = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

/**
 * Admin action (SPEC §7): LMS asks the CRM to review a learner's licence status after training.
 * The CRM stays the authority, so the request stays pending until the CRM acknowledges it.
 */
export function LicenceReviewAction({ userId, licence }: { userId: string; licence: LicenceView }) {
  const { t, i18n } = useTranslation('record')
  const [open, setOpen] = useState(false)
  const [requested, setRequested] = useState<LicenceStatus>('active')
  const request = useRequestLicenceReview(userId)
  const options = LICENCE_STATUSES.map((value) => ({
    value,
    label: i18n.language === 'ar' ? codeLabel(value, englishStatus(value)) : englishStatus(value),
  }))
  if (!licence.tracked) return null
  const pending = licence.pendingRequest !== null
  return (
    <>
      <Button variant="outline" disabled={pending} onClick={() => setOpen(true)}>
        <SendHorizontal aria-hidden /> {t('licenceReview.button')}
      </Button>
      {pending ? (
        <p className="basis-full text-xs text-muted-foreground">{t('licenceReview.pending')}</p>
      ) : null}
      <ReasonDialog
        open={open}
        onOpenChange={setOpen}
        title={t('licenceReview.title')}
        description={t('licenceReview.description')}
        confirmLabel={t('licenceReview.confirm')}
        pending={request.isPending}
        onConfirm={async (reason) => {
          try {
            await request.mutateAsync({ requestedStatus: requested, reason })
            toast.success(t('licenceReview.sent'), {
              description: t('licenceReview.sentBody'),
            })
            setOpen(false)
          } catch (e) {
            toast.error(e instanceof ApiError ? errorText(e.message) : t('licenceReview.failed'))
          }
        }}
      >
        <Field id="licence-requested" label={t('licenceReview.statusLabel')}>
          <OptionSelect
            id="licence-requested"
            value={requested}
            onChange={(v) => v && setRequested(v as LicenceStatus)}
            options={options}
          />
        </Field>
      </ReasonDialog>
    </>
  )
}
