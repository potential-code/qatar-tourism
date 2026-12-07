import { SESSION_RUBRIC, THRESHOLDS } from '@shared/constants'
import { useQuery } from '@tanstack/react-query'
import { BookOpenCheck, FileText, Scale } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SwoopReveal } from '@/components/brand/SwoopReveal'
import { PageHeader } from '@/components/layout/PageHeader'
import { Reveal } from '@/components/motion/Reveal'
import { QueryErrorPanel } from '@/features/sessions/components/QueryErrorPanel'
import { tr } from '@/i18n/localised'
import { qatarDateShort } from '@/lib/format/qatar-time'
import { resourcesQuery } from '../../queries/trainer.queries'
import { WorkspaceSkeleton } from '../shared/WorkspaceSkeleton'

const GUIDES = [
  { key: 'rubric', icon: Scale },
  { key: 'attendance', icon: BookOpenCheck },
  { key: 'reschedule', icon: FileText },
] as const

/** Facilitation resources: the rubric, the operating rules, and materials from the trainer's sessions. */
export function TrainerResourcesPage() {
  const { t, i18n } = useTranslation('trainer')
  const lang = i18n.language
  const resources = useQuery(resourcesQuery())
  return (
    <>
      <PageHeader title={t('resources.title')} description={t('resources.description')} />
      <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr]">
        <SwoopReveal className="aspect-[16/10] rounded-xl">
          <img
            src="/images/official/grid-qatar-national-library-2-7740-wip-5.jpg"
            alt={t('resources.photoAlt')}
            className="size-full object-cover"
          />
        </SwoopReveal>
        <Reveal className="rounded-xl border bg-card p-6 shadow-xs">
          <h2 className="font-display text-2xl font-light text-ink">{t('resources.rubric')}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('resources.rubricNote', { passMark: THRESHOLDS.sessionPass })}
          </p>
          <ul className="mt-4 grid gap-3">
            {SESSION_RUBRIC.map((r) => (
              <li
                key={r.key}
                className="flex items-center justify-between gap-3 border-b pb-3 last:border-0 last:pb-0"
              >
                <span className="text-sm text-ink">{t(`score.rubric.${r.key}`)}</span>
                <span className="font-display text-2xl tabular-nums text-teal-deep">{r.max}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {GUIDES.map((g) => (
          <Reveal key={g.key} className="rounded-xl border bg-card p-5 shadow-xs">
            <g.icon aria-hidden className="size-6 text-maroon" />
            <h3 className="mt-3 font-display text-xl text-ink">
              {t(`resources.guides.${g.key}.title`)}
            </h3>
            <p className="mt-1 text-sm text-ink-soft">{t(`resources.guides.${g.key}.body`)}</p>
          </Reveal>
        ))}
      </div>
      <section className="flex flex-col gap-3">
        <h2 className="font-display text-2xl font-light text-ink">{t('resources.materials')}</h2>
        {resources.isPending ? (
          <WorkspaceSkeleton rows={2} />
        ) : resources.isError ? (
          <QueryErrorPanel error={resources.error} onRetry={() => resources.refetch()} />
        ) : resources.data.sessionMaterials.length === 0 ? (
          <p className="rounded-xl border border-dashed bg-card/60 p-6 text-sm text-muted-foreground">
            {t('resources.noMaterials')}
          </p>
        ) : (
          <ul className="grid gap-3 lg:grid-cols-2">
            {resources.data.sessionMaterials.map((s) => (
              <li key={s.id} className="rounded-xl border bg-card p-4">
                <p className="font-medium text-ink">{tr(s.title, lang)}</p>
                <p className="text-xs text-muted-foreground">
                  {s.code}
                  {lang === 'ar' ? '، ' : ', '}
                  {qatarDateShort(s.startsAt)}
                </p>
                <ul className="mt-2 list-disc ps-5 text-sm text-ink-soft">
                  {s.materials.map((m) => (
                    <li key={m.title}>{tr(m.title, lang)}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
