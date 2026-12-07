import { useQuery } from '@tanstack/react-query'
import { KeyRound, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { tr } from '@/i18n/localised'
import { type SsoInput, saveSsoConfig } from '@/services/integrations.service'
import {
  beginSsoTest,
  completeSsoTest,
  type IdpAssertion,
  type SsoTestResult,
} from '@/services/sso-test.service'
import { Field } from '../../hub/components/Field'
import { OptionSelect } from '../../hub/components/OptionSelect'
import { Panel } from '../../hub/components/Panel'
import { CardsSkeleton, ErrorPanel } from '../../hub/components/QueryStates'
import { qDateTime } from '../../hub/utils/format'
import { snapshotQuery, useIntegrationMutation } from '../queries/integrations.queries'
import { FlowStrip } from './FlowStrip'
import { IdpDialog } from './IdpDialog'
import { FieldNote, issueMap, ReadOnlyValue, StateBadge } from './shared'

const PROTOCOLS = [
  { value: 'saml', label: 'SAML 2.0' },
  { value: 'oidc', label: 'OpenID Connect' },
]

/** SSO: provider settings, role mapping and the mock-IdP Test sign in. */
export function SsoTab() {
  const { t, i18n } = useTranslation('integrations')
  const query = useQuery(snapshotQuery())
  const [form, setForm] = useState<SsoInput | null>(null)
  const [assertion, setAssertion] = useState<IdpAssertion | null>(null)
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState<SsoTestResult | null>(null)

  useEffect(() => {
    if (query.data && !form) {
      const { providerName, protocol, entityId, roleMapping } = query.data.sso
      setForm({ providerName, protocol, entityId, roleMapping })
    }
  }, [query.data, form])

  const save = useIntegrationMutation(saveSsoConfig, t('integ.sso.saved'))
  const begin = useIntegrationMutation(beginSsoTest)
  const complete = useIntegrationMutation(completeSsoTest)

  if (query.isPending || !form) return <CardsSkeleton count={2} className="grid gap-5" />
  if (query.isError) return <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
  const sso = query.data.sso
  const errors = issueMap(save.error, i18n.language)
  const startTest = () =>
    begin.mutate(undefined, {
      onSuccess: (a) => {
        setAssertion(a)
        setOpen(true)
      },
    })
  const choose = (outcome: 'approve' | 'fail') =>
    complete.mutate(outcome, {
      onSuccess: (r) => {
        setResult(r)
        setOpen(false)
      },
    })

  return (
    <div className="grid gap-6">
      <Panel
        title={t('integ.sso.title')}
        description={t('integ.sso.description')}
        action={<StateBadge state={sso.state} />}
      >
        <form
          className="grid gap-5"
          onSubmit={(e) => {
            e.preventDefault()
            save.mutate(form)
          }}
        >
          <div className="grid gap-5 md:grid-cols-2">
            <Field id="sso-name" label={t('integ.sso.providerName')} error={errors.providerName}>
              <Input
                id="sso-name"
                value={form.providerName}
                onChange={(e) => setForm({ ...form, providerName: e.target.value })}
                aria-invalid={Boolean(errors.providerName)}
              />
            </Field>
            <Field id="sso-protocol" label={t('integ.sso.protocol')} error={errors.protocol}>
              <OptionSelect
                id="sso-protocol"
                value={form.protocol}
                onChange={(v) =>
                  v && setForm({ ...form, protocol: v === 'oidc' ? 'oidc' : 'saml' })
                }
                options={PROTOCOLS}
              />
            </Field>
            <Field id="sso-entity" label={t('integ.sso.entity')} error={errors.entityId}>
              <Input
                id="sso-entity"
                dir="ltr"
                value={form.entityId}
                onChange={(e) => setForm({ ...form, entityId: e.target.value })}
                aria-invalid={Boolean(errors.entityId)}
              />
            </Field>
            <ReadOnlyValue
              label={t('integ.sso.secret')}
              value={sso.maskedSecret}
              hint={t('integ.common.placeholderHint')}
            />
            <Field
              id="sso-learner"
              label={t('integ.sso.learnerMapping')}
              hint={t('integ.sso.learnerHint')}
              error={errors.learnerRole}
            >
              <Input
                id="sso-learner"
                value={form.roleMapping.learner}
                onChange={(e) =>
                  setForm({
                    ...form,
                    roleMapping: { ...form.roleMapping, learner: e.target.value },
                  })
                }
              />
            </Field>
            <Field
              id="sso-trainer"
              label={t('integ.sso.trainerMapping')}
              hint={t('integ.sso.trainerHint')}
              error={errors.trainerRole}
            >
              <Input
                id="sso-trainer"
                value={form.roleMapping.trainer}
                onChange={(e) =>
                  setForm({
                    ...form,
                    roleMapping: { ...form.roleMapping, trainer: e.target.value },
                  })
                }
              />
            </Field>
          </div>
          <FieldNote id="sso" error={errors['']} />
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? t('integ.common.saving') : t('integ.common.save')}
            </Button>
            <Button type="button" variant="outline" onClick={startTest} disabled={begin.isPending}>
              <KeyRound /> {t('integ.sso.testSignIn')}
            </Button>
            <p className="text-xs text-muted-foreground">
              {t('integ.sso.lastTest', {
                when: sso.lastTestAt ? qDateTime(sso.lastTestAt) : t('integ.sso.notRun'),
              })}
            </p>
          </div>
        </form>
      </Panel>

      <Panel title={t('integ.sso.testSignIn')} description={t('integ.sso.testDescription')}>
        <div className="grid gap-4">
          <FlowStrip
            statuses={
              result
                ? result.ok
                  ? ['passed', 'passed', 'passed', 'passed']
                  : ['passed', 'failed', 'skipped', 'skipped']
                : []
            }
          />
          {result?.ok ? (
            <p
              role="status"
              className="rounded-lg border border-success/25 bg-success/10 px-4 py-3 text-sm text-ink"
            >
              {tr(result.message, i18n.language)}
            </p>
          ) : result ? (
            <div
              role="alert"
              className="flex flex-wrap items-center gap-3 rounded-lg border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm"
            >
              <p className="grow text-ink">
                <span className="font-medium">{t('integ.sso.testFailed')}</span>
                {tr(result.reason, i18n.language)}
              </p>
              <Button size="sm" variant="outline" onClick={startTest}>
                <RotateCcw /> {t('integ.sso.retry')}
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{t('integ.sso.runPrompt')}</p>
          )}
        </div>
      </Panel>

      <IdpDialog
        open={open}
        onOpenChange={setOpen}
        assertion={assertion}
        pending={complete.isPending}
        onChoose={choose}
      />
    </div>
  )
}
