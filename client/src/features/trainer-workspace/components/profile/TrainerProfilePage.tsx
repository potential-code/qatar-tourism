import { useQuery } from '@tanstack/react-query'
import { Award, Building2, Languages } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ArchFrame } from '@/components/brand/ArchFrame'
import { initialsOf } from '@/components/data/PersonAvatar'
import { PageHeader } from '@/components/layout/PageHeader'
import { Reveal } from '@/components/motion/Reveal'
import { Badge } from '@/components/ui/badge'
import { QueryErrorPanel } from '@/features/sessions/components/QueryErrorPanel'
import { localised, tr } from '@/i18n/localised'
import { profileQuery } from '../../queries/trainer.queries'
import { WorkspaceSkeleton } from '../shared/WorkspaceSkeleton'

/** Trainer profile (brief §16), with the visible fictional-data note. */
export function TrainerProfilePage() {
  const { t, i18n } = useTranslation('trainer')
  const lang = i18n.language
  const profile = useQuery(profileQuery())
  if (profile.isPending) return <WorkspaceSkeleton rows={2} />
  if (profile.isError)
    return <QueryErrorPanel error={profile.error} onRetry={() => profile.refetch()} />
  const p = localised(profile.data, lang)
  const fullName = tr(profile.data.fullName, lang)
  return (
    <>
      <PageHeader title={t('profile.title')} description={t('profile.description')} />
      <div className="grid gap-8 lg:grid-cols-[18rem_1fr]">
        <Reveal className="mx-auto w-full max-w-72">
          <ArchFrame className="aspect-[4/5] overflow-hidden bg-teal">
            {p.avatarPath ? (
              <img
                src={p.avatarPath}
                alt={t('profile.portrait', { name: fullName })}
                className="size-full object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center bg-gradient-to-b from-teal to-teal-deep">
                <span className="font-display text-7xl font-light text-white">
                  {initialsOf(profile.data.fullName)}
                </span>
              </div>
            )}
          </ArchFrame>
        </Reveal>
        <Reveal className="flex flex-col gap-5">
          <div>
            <p className="text-sm text-muted-foreground">
              {t('profile.trainerCode', { code: p.code })}
            </p>
            <h2 className="font-display text-4xl font-light text-ink">{fullName}</h2>
            <p className="text-lg text-ink-soft">{tr(p.headline, lang)}</p>
          </div>
          <p className="max-w-[65ch] text-ink-soft">{p.bio}</p>
          <dl className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            <div className="rounded-xl border bg-card p-4">
              <dt className="flex items-center gap-2 text-xs text-muted-foreground">
                <Languages aria-hidden className="size-4 text-teal" /> {t('profile.languages')}
              </dt>
              <dd className="mt-1 text-sm">
                {p.languages.map((l) => tr(l, lang)).join(t('profile.languagesJoin'))}
              </dd>
            </div>
            <div className="rounded-xl border bg-card p-4">
              <dt className="flex items-center gap-2 text-xs text-muted-foreground">
                <Building2 aria-hidden className="size-4 text-teal" /> {t('profile.provider')}
              </dt>
              <dd className="mt-1 text-sm">{tr(p.organisation, lang)}</dd>
            </div>
            <div className="rounded-xl border bg-card p-4">
              <dt className="flex items-center gap-2 text-xs text-muted-foreground">
                <Award aria-hidden className="size-4 text-teal" /> {t('profile.delivered')}
              </dt>
              <dd className="mt-1 font-display text-2xl tabular-nums">{p.sessionsDelivered}</dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-2">
            {p.expertise.map((e) => (
              <Badge key={e} variant="outline" className="border-teal/30 text-teal-deep">
                {e}
              </Badge>
            ))}
          </div>
          <p className="text-sm text-ink-soft">
            {t('profile.approved', {
              list: p.programmes
                .map((pr) => t('profile.programme', { code: pr.code, title: tr(pr.title, lang) }))
                .join(lang === 'ar' ? '، ' : ', '),
            })}
          </p>
          <p className="rounded-lg border border-maroon/15 bg-maroon-mist px-3 py-2 text-sm text-maroon-deep">
            {t('profile.fictional')}
          </p>
        </Reveal>
      </div>
    </>
  )
}
