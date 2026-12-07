import {
  ASSIGNMENT_RUBRIC,
  ROLEPLAY_RUBRIC,
  ROLEPLAY_SCORING,
  SESSION_RUBRIC,
  THRESHOLDS,
} from '@shared/constants'
import { Info } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { tr } from '@/i18n/localised'
import { Panel } from '../../hub/components/Panel'

/** Labels for each threshold live in `integrations:assess.rubrics.threshold.<key>`. */
type ThresholdKey = keyof typeof THRESHOLDS

function Weights({ rows, max }: { rows: readonly { label: string; max: number }[]; max: number }) {
  const { t, i18n } = useTranslation('integrations')
  return (
    <ul className="grid gap-3">
      {rows.map((r) => (
        <li key={r.label} className="grid gap-1">
          <div className="flex justify-between text-sm">
            <span className="text-ink">{tr(r.label, i18n.language)}</span>
            <span className="tabular-nums text-muted-foreground">
              {t('assess.rubrics.points', { count: r.max })}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-teal-mist">
            <div
              className="h-full rounded-full bg-teal"
              style={{ width: `${(r.max / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Scoring rubrics and thresholds (brief §9, §10), labelled as illustrative demo defaults. */
export function Rubrics() {
  const { t } = useTranslation('integrations')
  return (
    <div className="grid gap-6">
      <p className="flex items-start gap-2 rounded-xl border border-maroon/15 bg-maroon-mist px-4 py-3 text-sm text-maroon-deep">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        {t('assess.rubrics.note')}
      </p>
      <div className="grid gap-6 xl:grid-cols-3">
        <Panel
          title={t('assess.rubrics.sessionTitle')}
          description={t('assess.rubrics.sessionDescription')}
        >
          <Weights rows={SESSION_RUBRIC} max={30} />
        </Panel>
        <Panel
          title={t('assess.rubrics.assignmentTitle')}
          description={t('assess.rubrics.assignmentDescription')}
        >
          <Weights rows={ASSIGNMENT_RUBRIC} max={25} />
        </Panel>
        <Panel
          title={t('assess.rubrics.aiTitle')}
          description={t('assess.rubrics.aiDescription', {
            max: ROLEPLAY_SCORING.maxPerCriterion,
            total: ROLEPLAY_SCORING.maxTotal,
          })}
        >
          <Weights
            rows={ROLEPLAY_RUBRIC.map((r) => ({
              label: r.label,
              max: ROLEPLAY_SCORING.maxPerCriterion,
            }))}
            max={4}
          />
        </Panel>
      </div>
      <Panel title={t('assess.rubrics.thresholds')}>
        <dl className="grid gap-x-10 gap-y-3 md:grid-cols-2">
          {(Object.keys(THRESHOLDS) as ThresholdKey[]).map((key) => (
            <div
              key={key}
              className="flex items-baseline justify-between gap-4 border-b border-dashed pb-2 text-sm"
            >
              <dt className="text-muted-foreground">{t(`assess.rubrics.threshold.${key}`)}</dt>
              <dd className="font-display text-lg text-ink tabular-nums">{THRESHOLDS[key]}</dd>
            </div>
          ))}
        </dl>
      </Panel>
    </div>
  )
}
