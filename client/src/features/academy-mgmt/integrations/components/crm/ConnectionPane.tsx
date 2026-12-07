import { useQuery } from '@tanstack/react-query'
import { Pause, Play, PlugZap, RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { shownValue, storedValue, tr } from '@/i18n/localised'
import { CRM_CATEGORIES } from '@/services/crm/common'
import {
  type CrmConnectionInput,
  runCrmDemoSync,
  saveCrmConnection,
  setCrmOutage,
  setCrmPaused,
  testCrmConnection,
} from '@/services/crm.service'
import { Field } from '../../../hub/components/Field'
import { OptionSelect } from '../../../hub/components/OptionSelect'
import { Panel } from '../../../hub/components/Panel'
import { CardsSkeleton, ErrorPanel } from '../../../hub/components/QueryStates'
import { StatusPill } from '../../../hub/components/StatusPill'
import { qDateTime } from '../../../hub/utils/format'
import { crmConnectionQuery, useIntegrationMutation } from '../../queries/integrations.queries'
import { CheckGroup, issueMap, ReadOnlyValue, StateBadge } from '../shared'

/** Connection: demo settings, Test connection, Save, Pause sync and Run demo sync. */
export function ConnectionPane() {
  const { t, i18n } = useTranslation('integrations')
  const lang = i18n.language
  const DIRECTIONS = [
    { value: 'both', label: t('crm.direction.both') },
    { value: 'crm_to_lms', label: t('crm.direction.crmToLmsOnly') },
    { value: 'lms_to_crm', label: t('crm.direction.lmsToCrmOnly') },
  ]
  const TRIGGERS = [
    { value: 'event-driven', label: t('crm.trigger.eventDriven') },
    { value: 'scheduled', label: t('crm.trigger.scheduled') },
    { value: 'manual', label: t('crm.trigger.manual') },
  ]
  const query = useQuery(crmConnectionQuery())
  const [form, setForm] = useState<CrmConnectionInput | null>(null)
  const [testNote, setTestNote] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    if (query.data && !form) {
      const c = query.data
      setForm({
        name: c.name,
        environment: c.environment,
        endpoint: c.endpoint,
        authMethod: c.authMethod,
        syncDirection: c.syncDirection,
        triggerMode: c.triggerMode,
        enabledCategories: c.enabledCategories,
      })
    }
  }, [query.data, form])

  const save = useIntegrationMutation(saveCrmConnection, t('crm.connection.saved'))
  const test = useIntegrationMutation(testCrmConnection)
  const pause = useIntegrationMutation(setCrmPaused, (c) =>
    c.paused ? t('crm.connection.paused') : t('crm.connection.resumed'),
  )
  const outage = useIntegrationMutation(setCrmOutage, (c) =>
    c.simulateOutage ? t('crm.connection.outageOn') : t('crm.connection.outageOff'),
  )
  const sync = useIntegrationMutation(runCrmDemoSync, (r) => {
    const done = r.results.filter((x) => x.status === 'processed').length
    const queued = r.results.filter((x) => x.status === 'queued').length
    return queued > 0
      ? t('crm.connection.syncQueued', { done, queued })
      : t('crm.connection.syncDone', { count: done })
  })

  if (query.isPending || !form) return <CardsSkeleton count={1} className="grid gap-5" />
  if (query.isError) return <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
  const crm = query.data
  const errors = Object.fromEntries(
    Object.entries(issueMap(save.error)).map(([k, v]) => [k, tr(v, lang)]),
  )

  return (
    <Panel
      title={t('crm.connection.title')}
      description={t('crm.connection.description')}
      action={<StateBadge state={crm.state} />}
    >
      <form
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          save.mutate(form)
        }}
      >
        <div className="grid gap-5 md:grid-cols-2">
          <Field id="crm-name" label={t('crm.connection.name')} error={errors.name}>
            <Input
              id="crm-name"
              value={shownValue(form.name, crm.name, lang)}
              onChange={(e) =>
                setForm({ ...form, name: storedValue(e.target.value, crm.name, lang) })
              }
              aria-invalid={Boolean(errors.name)}
            />
          </Field>
          <Field id="crm-env" label={t('crm.connection.environment')} error={errors.environment}>
            <Input
              id="crm-env"
              value={shownValue(form.environment, crm.environment, lang)}
              onChange={(e) =>
                setForm({
                  ...form,
                  environment: storedValue(e.target.value, crm.environment, lang),
                })
              }
            />
          </Field>
          <Field id="crm-endpoint" label={t('crm.connection.endpoint')} error={errors.endpoint}>
            <Input
              id="crm-endpoint"
              dir="ltr"
              value={form.endpoint}
              onChange={(e) => setForm({ ...form, endpoint: e.target.value })}
              aria-invalid={Boolean(errors.endpoint)}
            />
          </Field>
          <Field id="crm-auth" label={t('crm.connection.authMethod')} error={errors.authMethod}>
            <Input
              id="crm-auth"
              value={shownValue(form.authMethod, crm.authMethod, lang)}
              onChange={(e) =>
                setForm({ ...form, authMethod: storedValue(e.target.value, crm.authMethod, lang) })
              }
            />
          </Field>
          <ReadOnlyValue
            label={t('crm.connection.credential')}
            value={crm.maskedCredential}
            hint={t('crm.connection.credentialHint')}
          />
          <div className="grid gap-1.5">
            <p className="text-sm font-medium text-ink">{t('crm.connection.lastTest')}</p>
            <p className="rounded-lg border bg-sand/60 px-3 py-2 text-sm">
              {crm.lastTestAt
                ? t('crm.connection.lastTestAt', { at: qDateTime(crm.lastTestAt) })
                : t('crm.connection.notRun')}
            </p>
          </div>
          <Field
            id="crm-direction"
            label={t('crm.connection.syncDirection')}
            error={errors.syncDirection}
          >
            <OptionSelect
              id="crm-direction"
              value={form.syncDirection}
              onChange={(v) =>
                v && setForm({ ...form, syncDirection: v as CrmConnectionInput['syncDirection'] })
              }
              options={DIRECTIONS}
            />
          </Field>
          <Field
            id="crm-trigger"
            label={t('crm.connection.triggerMode')}
            error={errors.triggerMode}
          >
            <OptionSelect
              id="crm-trigger"
              value={form.triggerMode}
              onChange={(v) =>
                v && setForm({ ...form, triggerMode: v as CrmConnectionInput['triggerMode'] })
              }
              options={TRIGGERS}
            />
          </Field>
        </div>
        <CheckGroup
          legend={t('crm.connection.categories')}
          idPrefix="crm-cat"
          options={CRM_CATEGORIES}
          value={form.enabledCategories}
          onChange={(next) =>
            setForm({ ...form, enabledCategories: next as CrmConnectionInput['enabledCategories'] })
          }
          error={errors.enabledCategories}
        />

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? t('crm.connection.saving') : t('crm.connection.save')}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={test.isPending}
            onClick={() =>
              test.mutate(undefined, {
                onSuccess: (r) => setTestNote({ ok: r.ok, text: r.message }),
              })
            }
          >
            <PlugZap /> {t('crm.connection.test')}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={pause.isPending}
            onClick={() => pause.mutate(!crm.paused)}
          >
            {crm.paused ? <Play /> : <Pause />}{' '}
            {crm.paused ? t('crm.connection.resume') : t('crm.connection.pause')}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={sync.isPending || crm.paused}
            onClick={() => sync.mutate(undefined)}
          >
            <RefreshCw /> {t('crm.connection.runSync')}
          </Button>
          {crm.paused ? (
            <StatusPill tone="warn">{t('crm.connection.pausedPill')}</StatusPill>
          ) : null}
        </div>
        {testNote ? (
          <p
            role="status"
            className={
              testNote.ok ? 'text-sm text-success' : 'text-sm font-medium text-destructive'
            }
          >
            {tr(testNote.text, lang)}
          </p>
        ) : null}

        <div className="flex items-start gap-3 rounded-xl border border-dashed p-4">
          <Switch
            id="crm-outage"
            checked={crm.simulateOutage}
            onCheckedChange={(v) => outage.mutate(v)}
            disabled={outage.isPending}
          />
          <div className="grid gap-0.5">
            <Label htmlFor="crm-outage">{t('crm.connection.outageLabel')}</Label>
            <p className="text-xs text-muted-foreground">{t('crm.connection.outageHint')}</p>
          </div>
        </div>
      </form>
    </Panel>
  )
}
