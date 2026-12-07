import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { tr } from '@/i18n/localised'
import { type HostingInput, saveHostingConfig } from '@/services/integrations.service'
import { Field } from '../../hub/components/Field'
import { OptionSelect } from '../../hub/components/OptionSelect'
import { Panel } from '../../hub/components/Panel'
import { CardsSkeleton, ErrorPanel } from '../../hub/components/QueryStates'
import { TableFrame } from '../../hub/components/TableFrame'
import {
  packagesQuery,
  snapshotQuery,
  useIntegrationMutation,
} from '../queries/integrations.queries'
import { AccessAuditTable } from './AccessAuditTable'
import { ReadOnlyValue, StateBadge } from './shared'

const DOWNLOADS = ['admin_only', 'assigned_trainers', 'nobody'] as const

/** Content Hosting: package catalogue, launch and download settings, protected URL and access log. */
export function ContentHostingTab() {
  const { t, i18n } = useTranslation('integrations')
  const ar = i18n.language === 'ar'
  const query = useQuery(snapshotQuery())
  const packages = useQuery(packagesQuery())
  const [form, setForm] = useState<HostingInput | null>(null)
  useEffect(() => {
    if (query.data && !form) {
      setForm({
        authenticatedLaunch: query.data.hosting.authenticatedLaunch,
        downloadPermission: query.data.hosting.downloadPermission,
      })
    }
  }, [query.data, form])
  const save = useIntegrationMutation(saveHostingConfig, t('integ.common.saved'))
  /** Language and access-group codes read as words in Arabic; English shows the codes as before. */
  const codeText = (group: 'languages' | 'groups', code: string) => {
    const key = `integ.hosting.${group}.${code}`
    return ar && i18n.exists(key, { ns: 'integrations' }) ? String(t(key as never)) : code
  }

  if (query.isPending || !form) return <CardsSkeleton count={2} className="grid gap-5" />
  if (query.isError) return <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
  const hosting = query.data.hosting

  return (
    <div className="grid gap-6">
      <Panel
        title={t('integ.hosting.catalogueTitle')}
        description={t('integ.hosting.catalogueDescription')}
        bodyClassName="p-0"
      >
        {packages.data ? (
          <TableFrame label={t('integ.hosting.catalogueTitle')}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('integ.hosting.package')}</TableHead>
                  <TableHead>{t('integ.hosting.language')}</TableHead>
                  <TableHead>{t('integ.hosting.format')}</TableHead>
                  <TableHead>{t('integ.hosting.version')}</TableHead>
                  <TableHead>{t('integ.hosting.accessGroup')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {packages.data.map((p) => (
                  <TableRow key={p.packageId}>
                    <TableCell>
                      <span className="font-medium text-ink">{tr(p.title, i18n.language)}</span>
                      <span className="block font-mono text-xs text-muted-foreground">
                        {p.packageId}
                      </span>
                    </TableCell>
                    <TableCell lang={ar ? undefined : p.language.toLowerCase()}>
                      {codeText('languages', p.language)}
                    </TableCell>
                    <TableCell>{p.format}</TableCell>
                    <TableCell>{p.version}</TableCell>
                    <TableCell>{codeText('groups', p.accessGroup)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableFrame>
        ) : (
          <div className="p-6 text-sm text-muted-foreground">{t('integ.hosting.loading')}</div>
        )}
      </Panel>

      <Panel
        title={t('integ.hosting.launchTitle')}
        description={t('integ.hosting.launchDescription')}
        action={<StateBadge state={hosting.state} />}
      >
        <form
          className="grid gap-5"
          onSubmit={(e) => {
            e.preventDefault()
            save.mutate(form)
          }}
        >
          <div className="flex items-center gap-3">
            <Switch
              id="auth-launch"
              checked={form.authenticatedLaunch}
              onCheckedChange={(v) => setForm({ ...form, authenticatedLaunch: v })}
            />
            <Label htmlFor="auth-launch">{t('integ.hosting.authLaunch')}</Label>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <Field id="download" label={t('integ.hosting.download')}>
              <OptionSelect
                id="download"
                value={form.downloadPermission}
                onChange={(v) =>
                  v &&
                  setForm({ ...form, downloadPermission: v as HostingInput['downloadPermission'] })
                }
                options={DOWNLOADS.map((value) => ({
                  value,
                  label: t(`integ.hosting.downloads.${value}`),
                }))}
              />
            </Field>
            <ReadOnlyValue
              label={t('integ.hosting.exampleUrl')}
              value={hosting.exampleProtectedUrl}
              hint={t('integ.hosting.exampleHint')}
            />
          </div>
          <div>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? t('integ.common.saving') : t('integ.common.save')}
            </Button>
          </div>
        </form>
      </Panel>

      <AccessAuditTable />
    </div>
  )
}
