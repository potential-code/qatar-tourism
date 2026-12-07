import { useQuery } from '@tanstack/react-query'
import { Braces, PlugZap } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { tr } from '@/i18n/localised'
import {
  CONNECTION_TYPES,
  EVENT_CATEGORIES,
  READ_SCOPES,
  WRITE_SCOPES,
} from '@/services/integrations/settings'
import {
  type ApiInput,
  getApiSample,
  saveApiConfig,
  testApiConnection,
} from '@/services/integrations.service'
import { Field } from '../../hub/components/Field'
import { OptionSelect } from '../../hub/components/OptionSelect'
import { Panel } from '../../hub/components/Panel'
import { CardsSkeleton, ErrorPanel } from '../../hub/components/QueryStates'
import { qDateTime } from '../../hub/utils/format'
import { snapshotQuery, useIntegrationMutation } from '../queries/integrations.queries'
import { CheckGroup, issueMap, ReadOnlyValue, StateBadge } from './shared'

type Sample = Awaited<ReturnType<typeof getApiSample>>

/** Connection type values (English codes from the service) to their label keys. */
const TYPE_KEYS: Record<string, 'rest_webhooks' | 'rest_polling' | 'batch'> = {
  'REST with webhooks': 'rest_webhooks',
  'REST polling': 'rest_polling',
  'Batch file exchange': 'batch',
}

/** API Access: demo base URL, scopes, categories, masked credential and a sample exchange. */
export function ApiTab() {
  const { t, i18n } = useTranslation('integrations')
  const query = useQuery(snapshotQuery())
  const [form, setForm] = useState<ApiInput | null>(null)
  const [sample, setSample] = useState<Sample | null>(null)

  useEffect(() => {
    if (query.data && !form) {
      const { baseUrl, connectionType, eventCategories, scopes } = query.data.api
      setForm({ baseUrl, connectionType, eventCategories, scopes })
    }
  }, [query.data, form])

  const save = useIntegrationMutation(saveApiConfig, t('integ.common.saved'))
  const test = useIntegrationMutation(testApiConnection, t('integ.api.testPassed'))
  const viewSample = useIntegrationMutation(getApiSample)

  if (query.isPending || !form) return <CardsSkeleton count={2} className="grid gap-5" />
  if (query.isError) return <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
  const api = query.data.api
  const errors = issueMap(save.error, i18n.language)
  const typeLabel = (value: string) => {
    const key = TYPE_KEYS[value]
    return key ? t(`integ.api.types.${key}`) : value
  }
  const optionLabel = (value: string) =>
    i18n.language === 'ar' && i18n.exists(`integ.api.options.${value}`, { ns: 'integrations' })
      ? String(t(`integ.api.options.${value}` as never))
      : value

  return (
    <div className="grid gap-6">
      <Panel
        title={t('integ.api.title')}
        description={t('integ.api.description')}
        action={<StateBadge state={api.state} />}
      >
        <form
          className="grid gap-5"
          onSubmit={(e) => {
            e.preventDefault()
            save.mutate(form)
          }}
        >
          <div className="grid gap-5 md:grid-cols-2">
            <Field id="api-url" label={t('integ.api.baseUrl')} error={errors.baseUrl}>
              <Input
                id="api-url"
                dir="ltr"
                value={form.baseUrl}
                onChange={(e) => setForm({ ...form, baseUrl: e.target.value })}
                aria-invalid={Boolean(errors.baseUrl)}
              />
            </Field>
            <Field
              id="api-type"
              label={t('integ.api.connectionType')}
              error={errors.connectionType}
            >
              <OptionSelect
                id="api-type"
                value={form.connectionType}
                onChange={(v) =>
                  v && setForm({ ...form, connectionType: v as ApiInput['connectionType'] })
                }
                options={CONNECTION_TYPES.map((value) => ({ value, label: typeLabel(value) }))}
              />
            </Field>
            <ReadOnlyValue
              label={t('integ.api.credential')}
              value={api.maskedCredential}
              hint={t('integ.common.placeholderHint')}
            />
            <div className="grid gap-1.5">
              <p className="text-sm font-medium text-ink">{t('integ.api.lastTest')}</p>
              <p className="rounded-lg border bg-sand/60 px-3 py-2 text-sm">
                {api.lastTestAt
                  ? t('integ.api.lastTestAt', { when: qDateTime(api.lastTestAt) })
                  : t('integ.api.notRun')}
              </p>
            </div>
          </div>
          <CheckGroup
            legend={t('integ.api.categories')}
            optionLabel={optionLabel}
            idPrefix="api-cat"
            options={EVENT_CATEGORIES}
            value={form.eventCategories}
            onChange={(eventCategories) => setForm({ ...form, eventCategories })}
            error={errors.eventCategories}
          />
          <div className="grid gap-5 md:grid-cols-2">
            <CheckGroup
              legend={t('integ.api.readScopes')}
              optionLabel={optionLabel}
              idPrefix="api-read"
              options={READ_SCOPES}
              value={form.scopes.read}
              onChange={(read) => setForm({ ...form, scopes: { ...form.scopes, read } })}
              error={errors.scopes}
            />
            <CheckGroup
              legend={t('integ.api.writeScopes')}
              optionLabel={optionLabel}
              idPrefix="api-write"
              options={WRITE_SCOPES}
              value={form.scopes.write}
              onChange={(write) => setForm({ ...form, scopes: { ...form.scopes, write } })}
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? t('integ.common.saving') : t('integ.common.save')}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={test.isPending}
              onClick={() => test.mutate(undefined)}
            >
              <PlugZap /> {t('integ.api.testConnection')}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={viewSample.isPending}
              onClick={() => viewSample.mutate(undefined, { onSuccess: setSample })}
            >
              <Braces /> {t('integ.api.viewSample')}
            </Button>
          </div>
        </form>
      </Panel>

      {sample ? (
        <Panel title={t('integ.api.sampleTitle')} description={tr(sample.note, i18n.language)}>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="grid gap-1.5">
              <p className="text-sm font-medium text-ink">{t('integ.api.request')}</p>
              <pre
                dir="ltr"
                className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-xs text-slate-100"
                // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region needs keyboard focus
                tabIndex={0}
              >{`${sample.request.method} ${sample.request.url}\n${JSON.stringify(sample.request.headers, null, 2)}\n\n${JSON.stringify(sample.request.body, null, 2)}`}</pre>
            </div>
            <div className="grid gap-1.5">
              <p className="text-sm font-medium text-ink">{t('integ.api.response')}</p>
              <pre
                dir="ltr"
                className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-xs text-slate-100"
                // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region needs keyboard focus
                tabIndex={0}
              >{`${sample.response.status}\n${JSON.stringify(sample.response.body, null, 2)}`}</pre>
            </div>
          </div>
        </Panel>
      ) : null}
    </div>
  )
}
