import type { CredentialLifecycle } from '@shared/constants/enums'
import { useTranslation } from 'react-i18next'
import { ArchFrame } from '@/components/brand/ArchFrame'
import { useRecordFormat } from '@/features/learner-record/utils/format'
import { tr as seedText } from '@/i18n/localised'
import { cn } from '@/lib/utils'

/**
 * On-screen demo certificate, matching the PDF: watermarked SAMPLE — NOT VALID across the
 * design, the arch motif as the single accent, and wording that never implies a licence.
 */
export function CertificateCanvas({
  learnerName,
  programmeTitle,
  code,
  completedAt,
  expiresAt,
  lifecycle,
}: {
  learnerName: string
  programmeTitle: string
  code: string
  completedAt: string
  expiresAt: string | null
  lifecycle: CredentialLifecycle
}) {
  const { t, i18n } = useTranslation('record')
  const format = useRecordFormat()
  const bad = lifecycle === 'revoked' || lifecycle === 'expired'
  const facts: [string, string, boolean][] = [
    [t('certificate.canvas.completionDate'), format.date(completedAt), false],
    [
      t('certificate.canvas.expiryDate'),
      expiresAt ? format.date(expiresAt) : t('certificate.canvas.noExpiry'),
      false,
    ],
    [t('certificate.canvas.id'), code, false],
    [t('certificate.canvas.status'), t(`credentials.lifecycle.${lifecycle}`), bad],
  ]
  return (
    <figure
      aria-label={t('certificate.canvas.aria', {
        code,
        name: seedText(learnerName, i18n.language),
      })}
      className="relative isolate overflow-hidden rounded-xl border bg-sand shadow-lg"
    >
      <span aria-hidden className="absolute inset-y-0 start-0 w-2 bg-teal" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 flex flex-col items-center justify-center gap-24 select-none"
      >
        {[0, 1].map((i) => (
          <p
            key={i}
            className="-rotate-[22deg] whitespace-nowrap font-sans text-4xl font-semibold tracking-wide text-maroon/[0.1] sm:text-6xl"
          >
            {t('certificate.canvas.watermark')}
          </p>
        ))}
      </div>
      <div className="m-3 flex flex-col items-center gap-4 border border-border/80 px-4 py-8 text-center sm:m-6 sm:gap-5 sm:px-10 sm:py-10">
        <ArchFrame className="w-28 sm:w-36">
          <div className="grid aspect-[3/4] place-items-center bg-teal-mist p-4 pt-10">
            <img
              src="/brand/qatar-tourism-logo.svg"
              alt={t('certificate.canvas.logoAlt')}
              className="w-full"
            />
          </div>
        </ArchFrame>
        <p className="text-xs font-medium tracking-[0.18em] text-teal-deep">
          {t('certificate.canvas.academy')}
        </p>
        <p className="font-display text-3xl font-light text-ink sm:text-4xl">
          {t('certificate.canvas.heading')}
        </p>
        <p className="font-display text-base italic text-muted-foreground">
          {t('certificate.canvas.confirms')}
        </p>
        <p className="font-display text-4xl text-teal-deep sm:text-5xl">
          {seedText(learnerName, i18n.language)}
        </p>
        <span aria-hidden className="h-px w-64 max-w-full bg-border" />
        <p className="font-display text-base italic text-muted-foreground">
          {t('certificate.canvas.completed')}
        </p>
        <p className="text-lg font-semibold text-ink">
          {t('certificate.canvas.programme', { title: seedText(programmeTitle, i18n.language) })}
        </p>
        <dl className="mt-2 grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(([label, value, isBad]) => (
            <div key={label}>
              <dt className="text-[11px] tracking-wider text-muted-foreground uppercase">
                {label}
              </dt>
              <dd className={cn('font-semibold text-ink', isBad && 'text-destructive')}>{value}</dd>
            </div>
          ))}
        </dl>
        <figcaption className="mt-2 max-w-xl text-xs text-maroon">
          {t('certificate.canvas.caption')}
        </figcaption>
      </div>
    </figure>
  )
}
