import { CheckCircle2, CloudUpload, TriangleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { LiveStatus } from '../hooks/useScormRuntime'
import { cmiLabel } from '../utils/labels'

/** Live CMI status from the running package, announced politely. */
export function ScormStatusLine({ status }: { status: LiveStatus | null }) {
  const { t } = useTranslation('content')
  return (
    <p
      aria-live="polite"
      className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground"
    >
      <span className="font-medium text-ink">{t('runtime.connected')}</span>
      {status ? (
        <>
          <span>{t('runtime.location', { location: status.location || t('runtime.start') })}</span>
          <span className="capitalize">{cmiLabel(t, status.completion)}</span>
          {status.scoreRaw !== null ? (
            <span>{t('runtime.score', { score: status.scoreRaw })}</span>
          ) : null}
          {status.saving ? (
            <span className="inline-flex items-center gap-1">
              <CloudUpload aria-hidden className="size-3.5" /> {t('runtime.saving')}
            </span>
          ) : status.error ? (
            <span className="inline-flex items-center gap-1 text-destructive">
              <TriangleAlert aria-hidden className="size-3.5" /> {t('runtime.error')}
            </span>
          ) : status.saved ? (
            <span className="inline-flex items-center gap-1 text-teal">
              <CheckCircle2 aria-hidden className="size-3.5" /> {t('runtime.saved')}
            </span>
          ) : null}
        </>
      ) : (
        <span>{t('runtime.waiting')}</span>
      )}
    </p>
  )
}
