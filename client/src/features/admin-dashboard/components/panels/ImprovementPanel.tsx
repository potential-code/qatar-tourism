import { PROGRAMME_LABELS } from '@shared/schemas/admin-labels'
import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '@/components/ui/empty-state'
import { tr } from '@/i18n/localised'
import type { Overview } from '../../queries/analytics.queries'
import { count, signed } from '../../utils/format'
import { GroupedBarChart } from '../charts/GroupedBarChart'
import { PanelCard } from '../PanelCard'

/**
 * Brief §12 learning improvement: paired pre/post with sample size, programme and assessment
 * version, a competency breakdown and the percentage-point gain.
 */
export function ImprovementPanel({ data, onOpen }: { data: Overview; onOpen: () => void }) {
  const { t, i18n } = useTranslation('admin')
  const { overall, byProgramme, competencies } = data.improvement
  const label = (text: string) => tr(text, i18n.language)
  return (
    <PanelCard
      title={t('improvement.title')}
      description={t('improvement.description')}
      info={{
        label: data.definitions.improvement.label,
        definition: data.definitions.improvement.definition,
      }}
      className="col-span-7"
    >
      {overall.n === 0 ? (
        <EmptyState
          size="sm"
          title={t('improvement.emptyTitle')}
          description={t('improvement.emptyBody')}
        />
      ) : (
        <>
          <div className="grid grid-cols-[1.1fr_1fr_1fr] gap-3">
            <div className="rounded-xl bg-maroon-mist/70 p-4">
              <p className="text-xs text-maroon-deep/80">{t('improvement.averageGain')}</p>
              <p className="mt-1 font-display text-4xl leading-none font-light text-maroon-deep tabular-nums">
                {signed(overall.gain)}
                <span className="ms-1 text-base">{t('improvement.pp')}</span>
              </p>
              <p className="mt-2 text-xs text-maroon-deep/80">
                {t('improvement.sample', {
                  n: count(overall.n),
                  versions: overall.versions.join(', '),
                })}
              </p>
            </div>
            {byProgramme.map((p) => (
              <div key={p.programme} className="rounded-xl border p-4">
                <p className="text-xs text-muted-foreground">
                  {label(PROGRAMME_LABELS[p.programme])}
                </p>
                <p className="mt-1 flex items-center gap-2 font-display text-2xl tabular-nums text-ink">
                  {p.pre}
                  <ArrowRight
                    className="size-4 text-muted-foreground rtl:-scale-x-100"
                    aria-label={t('improvement.to')}
                  />
                  {p.post}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  <span className="font-medium text-teal-deep">
                    {t('improvement.programmeGain', { gain: signed(p.gain) })}
                  </span>{' '}
                  ·{' '}
                  {t('improvement.programmeSample', {
                    n: count(p.n),
                    versions: p.versions.join(', '),
                  })}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-5 mb-1 text-xs font-medium text-muted-foreground">
            {t('improvement.breakdown', { n: count(overall.n) })}
          </p>
          <GroupedBarChart
            data={competencies.map((c) => ({ label: label(c.label), pre: c.pre, post: c.post }))}
            series={[
              { key: 'pre', label: t('improvement.pre') },
              { key: 'post', label: t('improvement.post') },
            ]}
            height={230}
          />
          <p className="sr-only">
            {competencies
              .map((c) =>
                t('improvement.srItem', {
                  label: label(c.label),
                  pre: c.pre,
                  post: c.post,
                  gain: c.gain,
                }),
              )
              .join(' ')}
          </p>
          <button
            type="button"
            onClick={onOpen}
            className="mt-3 self-start text-sm font-medium text-teal underline-offset-4 hover:underline"
          >
            {t('improvement.open')}
          </button>
        </>
      )}
    </PanelCard>
  )
}
