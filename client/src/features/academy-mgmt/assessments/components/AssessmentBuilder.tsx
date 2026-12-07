import { useQuery } from '@tanstack/react-query'
import { Rocket } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { DemoSettingsNote } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SegmentedControl, SegmentedControlItem } from '@/components/ui/segmented-control'
import { Switch } from '@/components/ui/switch'
import { tr } from '@/i18n/localised'
import { ApiError } from '@/lib/api-error'
import { Field } from '../../hub/components/Field'
import { OptionSelect } from '../../hub/components/OptionSelect'
import { Panel } from '../../hub/components/Panel'
import { CardsSkeleton, ErrorPanel } from '../../hub/components/QueryStates'
import { ReasonDialog } from '../../hub/components/ReasonDialog'
import { StatusPill } from '../../hub/components/StatusPill'
import {
  type RuleConfig,
  type RuleItem,
  rulesQuery,
  usePublishRule,
} from '../queries/assessments.queries'
import { toOptions, useAssessLabels } from '../utils/labels'
import { type Availability, DrawGrid } from './DrawGrid'
import { RulePreview } from './RulePreview'

/** Assessment Builder: the rule for each programme and assessment, with preview and versioned publishing. */
export function AssessmentBuilder() {
  const { t } = useTranslation('integrations')
  const query = useQuery(rulesQuery())
  const [programme, setProgramme] = useState<'A' | 'B'>('A')
  const [kind, setKind] = useState<'pre' | 'post'>('post')

  if (query.isPending) return <CardsSkeleton count={2} className="grid gap-5 lg:grid-cols-2" />
  if (query.isError) return <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
  const current = query.data.items.find((i) => i.programme === programme && i.kind === kind)

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-4">
        <SegmentedControl
          aria-label={t('assess.builder.programmeAria')}
          value={programme}
          onValueChange={(v) => v && setProgramme(v as 'A' | 'B')}
        >
          <SegmentedControlItem value="A">{t('assess.labels.programA')}</SegmentedControlItem>
          <SegmentedControlItem value="B">{t('assess.labels.programB')}</SegmentedControlItem>
        </SegmentedControl>
        <SegmentedControl
          aria-label={t('assess.builder.assessmentAria')}
          value={kind}
          onValueChange={(v) => v && setKind(v as 'pre' | 'post')}
        >
          <SegmentedControlItem value="pre">
            {t('assess.labels.kindShort.pre')}
          </SegmentedControlItem>
          <SegmentedControlItem value="post">
            {t('assess.labels.kindShort.post')}
          </SegmentedControlItem>
        </SegmentedControl>
        <DemoSettingsNote />
      </div>
      {current ? (
        <RuleForm
          key={`${current.id}`}
          item={current}
          available={query.data.questionsAvailable as Availability}
        />
      ) : (
        <p className="text-sm text-muted-foreground">{t('assess.builder.noRule')}</p>
      )}
    </div>
  )
}

function RuleForm({ item, available }: { item: RuleItem; available: Availability }) {
  const { t, i18n } = useTranslation('integrations')
  const L = useAssessLabels()
  const kindLabel = L.kind[item.kind]
  const publish = usePublishRule()
  const [config, setConfig] = useState<RuleConfig>(item.config)
  const [confirming, setConfirming] = useState(false)
  const isPre = item.kind === 'pre'
  const patch = (next: Partial<RuleConfig>) => setConfig((prev) => ({ ...prev, ...next }))
  const total = config.draws.reduce((sum, d) => sum + d.count, 0)
  const numberOrNull = (text: string) => (text.trim() === '' ? null : Number(text))

  const submit = (reason: string) =>
    publish.mutate(
      { config, reason },
      {
        onSuccess: (saved) => {
          toast.success(
            t('assess.builder.toastPublished', { kind: kindLabel, version: saved.version }),
            { description: t('assess.builder.toastPublishedDescription') },
          )
          setConfirming(false)
        },
        onError: (e) => {
          toast.error(
            e instanceof ApiError
              ? tr(e.message, i18n.language)
              : t('assess.builder.publishFailed'),
          )
          setConfirming(false)
        },
      },
    )

  return (
    <div className="grid gap-5">
      <Panel
        title={t('assess.builder.panelTitle', { kind: kindLabel, programme: item.programme })}
        description={t('assess.builder.panelDescription', {
          version: item.version,
          next: item.version + 1,
        })}
        action={
          <StatusPill tone="good">{t('assess.builder.live', { version: item.version })}</StatusPill>
        }
      >
        <div className="grid gap-6">
          <DrawGrid
            draws={config.draws}
            available={available}
            onChange={(draws) => patch({ draws })}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field
              id="b-pass"
              label={t('assess.builder.passPercent')}
              hint={isPre ? t('assess.builder.passHintPre') : t('assess.builder.passHint')}
            >
              <Input
                id="b-pass"
                type="number"
                min={1}
                max={100}
                disabled={isPre}
                value={config.passPercent ?? ''}
                onChange={(e) => patch({ passPercent: numberOrNull(e.target.value) })}
                className="w-28"
              />
            </Field>
            <Field id="b-attempts" label={t('assess.builder.attemptLimit')}>
              <Input
                id="b-attempts"
                type="number"
                min={1}
                max={10}
                value={config.attemptLimit}
                onChange={(e) => patch({ attemptLimit: Number(e.target.value) })}
                className="w-28"
              />
            </Field>
            <Field
              id="b-time"
              label={t('assess.builder.timeLimit')}
              hint={t('assess.builder.timeHint')}
            >
              <Input
                id="b-time"
                type="number"
                min={1}
                max={240}
                value={config.timeLimitMinutes ?? ''}
                onChange={(e) => patch({ timeLimitMinutes: numberOrNull(e.target.value) })}
                className="w-28"
              />
            </Field>
            <Field id="b-feedback" label={t('assess.builder.feedbackRelease')}>
              <OptionSelect
                id="b-feedback"
                value={config.feedbackRelease}
                onChange={(v) =>
                  v && patch({ feedbackRelease: v as RuleConfig['feedbackRelease'] })
                }
                options={toOptions(L.feedback)}
              />
            </Field>
            <Field id="b-policy" label={t('assess.builder.scorePolicy')}>
              <OptionSelect
                id="b-policy"
                value={config.scorePolicy}
                onChange={(v) => v && patch({ scorePolicy: v as RuleConfig['scorePolicy'] })}
                options={toOptions(L.policy)}
              />
            </Field>
            <div className="grid content-start gap-3">
              <div className="flex items-center gap-2">
                <Switch
                  id="b-rq"
                  checked={config.randomiseQuestions}
                  onCheckedChange={(v) => patch({ randomiseQuestions: v })}
                />
                <label htmlFor="b-rq" className="text-sm">
                  {t('assess.builder.randomQuestions')}
                </label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="b-ro"
                  checked={config.randomiseOptions}
                  onCheckedChange={(v) => patch({ randomiseOptions: v })}
                />
                <label htmlFor="b-ro" className="text-sm">
                  {t('assess.builder.randomOptions')}
                </label>
              </div>
            </div>
          </div>
          <div className="rounded-lg bg-muted/60 p-4 text-sm">
            <p className="font-medium text-ink">{t('assess.builder.prerequisites')}</p>
            <p className="mt-1 text-ink/80">{L.prerequisite(`${item.programme}:${item.kind}`)}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {t('assess.builder.prerequisitesNote')}
              {item.programme === 'A' && item.kind === 'post'
                ? t('assess.builder.prerequisitesA80')
                : ''}
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <p className="text-sm text-muted-foreground">
            {t('assess.builder.perAttempt', { count: total })}
          </p>
          <Button onClick={() => setConfirming(true)} disabled={publish.isPending || total === 0}>
            <Rocket /> {t('assess.builder.publishVersion', { version: item.version + 1 })}
          </Button>
        </div>
      </Panel>
      <RulePreview config={config} />
      <ReasonDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t('assess.builder.confirmTitle', { kind: kindLabel, version: item.version + 1 })}
        description={t('assess.builder.confirmDescription')}
        confirmLabel={t('assess.builder.confirmLabel')}
        pending={publish.isPending}
        onConfirm={submit}
      />
    </div>
  )
}
