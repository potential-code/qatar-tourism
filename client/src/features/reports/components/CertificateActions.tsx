import { Link } from '@tanstack/react-router'
import { Download, ShieldCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useDownloadCertificate } from '@/features/certificates/queries/certificates.queries'

/** Certification report row: the watermarked PDF and the public verification page. */
export function CertificateActions({ code }: { code: string }) {
  const { t } = useTranslation('reports')
  const download = useDownloadCertificate()
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        disabled={download.isPending}
        onClick={() =>
          download.mutate(code, {
            onError: () => toast.error(t('certificate.downloadError')),
          })
        }
      >
        <Download aria-hidden />
        {t('certificate.download')}
      </Button>
      <Button asChild variant="ghost">
        <Link to="/certificates/verify/$id" params={{ id: code }}>
          <ShieldCheck aria-hidden />
          {t('certificate.verify')}
        </Link>
      </Button>
    </div>
  )
}
