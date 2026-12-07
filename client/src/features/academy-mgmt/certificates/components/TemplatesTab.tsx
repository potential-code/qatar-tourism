import { useQuery } from '@tanstack/react-query'
import { Download } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { tr } from '@/i18n/localised'
import { downloadBlob } from '@/lib/download'
import { templateSamplePdf } from '@/services/cpd.service'
import { Panel } from '../../hub/components/Panel'
import { ErrorPanel } from '../../hub/components/QueryStates'
import { templatesQuery } from '../queries/certificates-admin.queries'

const FIELDS = [
  'learnerName',
  'programmeTitle',
  'credentialId',
  'completionDate',
  'expiryDate',
  'status',
  'verificationLink',
] as const

/** Certificate templates. One Program A template; Program B has no programme certificate. */
export function TemplatesTab() {
  const { t, i18n } = useTranslation('integrations')
  const query = useQuery(templatesQuery())
  if (query.isError) return <ErrorPanel error={query.error} onRetry={() => void query.refetch()} />
  return (
    <div className="grid gap-6">
      {(query.data?.items ?? []).map((template) => (
        <Panel
          key={template.id}
          title={tr(template.name, i18n.language)}
          description={t('certs.templates.description', {
            version: template.ruleVersion,
            count: template.issued,
          })}
          action={
            <Button
              variant="outline"
              onClick={async () => {
                try {
                  const { blob, filename } = await templateSamplePdf()
                  downloadBlob(blob, filename)
                } catch {
                  toast.error(t('certs.templates.sampleFailed'))
                }
              }}
            >
              <Download aria-hidden /> {t('certs.templates.downloadSample')}
            </Button>
          }
        >
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="mb-2 text-sm font-medium">{t('certs.templates.fieldsHeading')}</h3>
              <ul className="grid gap-1.5 text-sm">
                {FIELDS.map((field) => (
                  <li key={field} className="rounded-md bg-muted px-3 py-1.5">
                    {t(`certs.templates.fields.${field}`)}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid content-start gap-3 text-sm">
              <div className="relative overflow-hidden rounded-xl border bg-sand p-5 text-center">
                <p
                  aria-hidden
                  className="pointer-events-none absolute inset-0 grid -rotate-[14deg] place-items-center text-3xl font-semibold text-maroon/10"
                >
                  {tr(template.watermark, i18n.language)}
                </p>
                <p className="text-xs tracking-widest text-teal-deep">
                  {t('certs.templates.academy')}
                </p>
                <p className="font-display text-lg text-ink">
                  {t('certs.templates.certificateTitle')}
                </p>
                <p className="text-muted-foreground">{t('certs.templates.sampleLearner')}</p>
              </div>
              <p className="text-muted-foreground">
                {t('certs.templates.watermarkBefore')}{' '}
                <strong>{tr(template.watermark, i18n.language)}</strong>{' '}
                {t('certs.templates.watermarkAfter')}
              </p>
            </div>
          </div>
        </Panel>
      ))}
    </div>
  )
}
