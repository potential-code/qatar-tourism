import type { LicenceStatus } from '@shared/constants'
import { useQuery } from '@tanstack/react-query'
import { Check, ChevronRight, Circle, RotateCcw, ShieldQuestion } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SimulatedTag } from '@/components/layout/SimulatedTag'
import { Button } from '@/components/ui/button'
import { tr } from '@/i18n/localised'
import type { AdvanceResult } from '@/services/crm/scenario'
import {
  advanceCrmScenario,
  resetCrmScenario,
  type ScenarioView,
} from '@/services/crm-scenario.service'
import { Field } from '../../../hub/components/Field'
import { OptionSelect } from '../../../hub/components/OptionSelect'
import { Panel } from '../../../hub/components/Panel'
import { CardsSkeleton, ErrorPanel } from '../../../hub/components/QueryStates'
import { StatusPill } from '../../../hub/components/StatusPill'
import { qDateTime } from '../../../hub/utils/format'
import { scenarioQuery, useIntegrationMutation } from '../../queries/integrations.queries'
import { ResolveMappingDialog } from './ResolveMappingDialog'

const DECISIONS = ['active', 'pending', 'suspended', 'expired'] as const

function LearnerCard({ s }: { s: ScenarioView }) {
  const { t, i18n } = useTranslation('integrations')
  const lang = i18n.language
  return (
    <div className="grid gap-1.5 rounded-xl border bg-sand/50 p-4 text-sm">
      <p className="font-medium text-ink">
        {t('crm.scenario.profile', { name: tr(s.learner.name, lang) })}
      </p>
      <p className="text-xs text-muted-foreground">
        {t('crm.scenario.linkedTo', { display: s.learner.display, crmId: s.learner.crmId })}
      </p>
      <p className="flex flex-wrap items-center gap-2">
        {t('crm.scenario.licenceStatus')}
        {s.licence ? (
          <StatusPill
            tone={
              s.licence.status === 'active'
                ? 'good'
                : s.licence.status === 'pending'
                  ? 'warn'
                  : 'bad'
            }
          >
            {t(`crm.scenario.licence.${s.licence.status}`)}
          </StatusPill>
        ) : (
          <StatusPill tone="muted">{t('crm.scenario.notTracked')}</StatusPill>
        )}
      </p>
      <p className="text-xs text-muted-foreground">{t('crm.scenario.licenceSource')}</p>
      {s.licence?.pending ? (
        <p className="text-xs text-muted-foreground">{tr(s.licence.pending, lang)}</p>
      ) : null}
    </div>
  )
}

/** Run scenario: the presenter advances steps 1 to 7; gates are never skipped silently. */
export function ScenarioPanel() {
  const { t, i18n } = useTranslation('integrations')
  const lang = i18n.language
  const query = useQuery(scenarioQuery())
  const [last, setLast] = useState<AdvanceResult | null>(null)
  const [decision, setDecision] = useState<string | null>(null)
  const [fixEvent, setFixEvent] = useState<string | null>(null)
  const advance = useIntegrationMutation(advanceCrmScenario)
  const reset = useIntegrationMutation(resetCrmScenario, t('crm.scenario.restarted'))

  if (query.isPending) return <CardsSkeleton count={1} className="grid" />
  if (query.isError) return <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
  const s = query.data
  const current = s.steps.find((x) => x.status === 'current')
  const blocked = last?.blocked === true
  const unmapped = blocked && last?.message.startsWith('Sync paused')
  const go = (input: Parameters<typeof advanceCrmScenario>[0] = {}) =>
    advance.mutate(input, { onSuccess: (r) => setLast(r.result) })

  return (
    <Panel
      title={t('crm.scenario.title')}
      description={t('crm.scenario.description')}
      action={<SimulatedTag label={t('crm.scenario.tag')} />}
    >
      <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
        <div className="grid gap-4">
          <ol className="grid gap-2">
            {s.steps.map((step) => (
              <li
                key={step.n}
                aria-current={step.status === 'current' ? 'step' : undefined}
                className="flex items-start gap-3 rounded-lg border px-3 py-2.5 text-sm data-[current=true]:border-teal/40 data-[current=true]:bg-teal-mist/40"
                data-current={step.status === 'current'}
              >
                <span aria-hidden className="mt-0.5 text-teal">
                  {step.status === 'done' ? (
                    <Check className="size-4" />
                  ) : step.status === 'current' ? (
                    <ChevronRight className="size-4" />
                  ) : (
                    <Circle className="size-4 text-muted-foreground" />
                  )}
                </span>
                <span className="grid gap-0.5">
                  <span className="font-medium text-ink">
                    {step.n}. {tr(step.title, lang)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {tr(step.actor, lang)} ·{' '}
                    {step.status === 'done'
                      ? t('crm.scenario.done')
                      : step.status === 'current'
                        ? t('crm.scenario.next')
                        : t('crm.scenario.waiting')}
                  </span>
                </span>
              </li>
            ))}
          </ol>

          {current?.n === 7 ? (
            <Field
              id="licence-decision"
              label={t('crm.scenario.decisionLabel')}
              hint={t('crm.scenario.decisionHint')}
            >
              <OptionSelect
                id="licence-decision"
                value={decision}
                placeholder={t('crm.scenario.decisionPlaceholder')}
                onChange={setDecision}
                options={DECISIONS.map((value) => ({
                  value,
                  label: t(`crm.scenario.licence.${value}`),
                }))}
              />
            </Field>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <Button
              disabled={advance.isPending || s.complete}
              onClick={() =>
                go(
                  current?.n === 7
                    ? { licenceDecision: (decision ?? undefined) as LicenceStatus | undefined }
                    : {},
                )
              }
            >
              {s.complete
                ? t('crm.scenario.complete')
                : t('crm.scenario.advance', { n: current?.n ?? 1 })}
            </Button>
            {blocked && !unmapped && current && current.n >= 3 && current.n <= 5 ? (
              <Button
                variant="outline"
                disabled={advance.isPending}
                onClick={() => go({ simulateEvidence: true })}
              >
                <ShieldQuestion /> {t('crm.scenario.simulatedEvidence')}
              </Button>
            ) : null}
            {unmapped && last?.events[0] ? (
              <Button
                variant="outline"
                onClick={() => setFixEvent(last.events[0]?.eventId ?? null)}
              >
                {t('crm.scenario.resolve')}
              </Button>
            ) : null}
            <Button
              variant="ghost"
              disabled={reset.isPending}
              onClick={() => reset.mutate(undefined, { onSuccess: () => setLast(null) })}
            >
              <RotateCcw /> {t('crm.scenario.restart')}
            </Button>
          </div>

          {last ? (
            <p
              role={blocked ? 'alert' : 'status'}
              className={
                blocked
                  ? 'rounded-lg border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-ink'
                  : 'rounded-lg border border-success/25 bg-success/10 px-4 py-3 text-sm text-ink'
              }
            >
              {tr(last.message, lang)}
            </p>
          ) : null}
          {s.simulatedEvidence ? (
            <p className="text-xs text-muted-foreground">{t('crm.scenario.simulatedNote')}</p>
          ) : null}
        </div>

        <div className="grid content-start gap-4">
          <LearnerCard s={s} />
          {s.log.length > 0 ? (
            <div className="grid gap-2">
              <p className="text-sm font-medium text-ink">{t('crm.scenario.runLog')}</p>
              <ol className="grid max-h-72 gap-2 overflow-auto text-xs">
                {[...s.log].reverse().map((l) => (
                  <li
                    key={`${l.at}-${l.step}-${l.result.slice(0, 12)}`}
                    className="rounded-md border p-2"
                  >
                    <span className="font-medium text-ink">
                      {t('crm.scenario.step', { n: l.step })}
                    </span>{' '}
                    · {qDateTime(l.at)}
                    {l.simulated ? t('crm.scenario.simulatedSuffix') : ''}
                    <span className="mt-0.5 block text-muted-foreground">{tr(l.result, lang)}</span>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
        </div>
      </div>
      <ResolveMappingDialog eventId={fixEvent} crmCode="QT-A" onClose={() => setFixEvent(null)} />
    </Panel>
  )
}
