import { Award, BadgeX, Pencil } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { cardHover } from '@/components/motion'
import { Badge } from '@/components/ui/badge'
import { localised, tr } from '@/i18n/localised'
import { useLocale } from '@/lib/format/useLocale'
import { cn } from '@/lib/utils'
import type { ProgrammeSummary } from '../types'
import { statusLabel } from '../utils/labels'

/** A programme with its reach, status and certification state, all counted from the database. */
export function ProgrammeCard({
  programme,
  onOpen,
}: {
  programme: ProgrammeSummary
  onOpen: () => void
}) {
  const { t, i18n } = useTranslation('mgmt', { keyPrefix: 'programmes' })
  const { t: tc } = useTranslation('common')
  const locale = useLocale()
  const view = localised(programme, i18n.language)
  const reduce = useReducedMotion()
  const rate = programme.enrolments
    ? Math.round((programme.completed / programme.enrolments) * 100)
    : 0
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      initial="rest"
      whileHover={reduce ? undefined : 'hover'}
      whileTap={reduce ? undefined : 'press'}
      variants={cardHover}
      className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card text-start focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      // Card button: a concise name that starts with the visible title (WCAG 2.5.3).
      data-a11y-card
      aria-label={t('card.aria', {
        title: view.title,
        programme: t('label', { code: programme.code }),
      })}
    >
      <div className="relative aspect-[16/8] overflow-hidden bg-teal-mist">
        {programme.cardImagePath ? (
          <img
            src={programme.cardImagePath}
            alt=""
            className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
        <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2 text-white">
          <span className="font-display text-4xl leading-none font-light">{programme.code}</span>
          <span
            className={cn(
              'rounded-full px-2.5 py-0.5 text-xs font-medium backdrop-blur-md',
              programme.status === 'published'
                ? 'bg-white/90 text-teal-deep'
                : 'bg-white/25 text-white',
            )}
          >
            {statusLabel(programme.status)}
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="grid gap-1">
          <p className="text-xs text-muted-foreground">
            {t('card.levels', { format: view.formatLabel, count: programme.levels })}
            {programme.isIllustrative ? t('card.illustrative') : ''}
          </p>
          <h2 className="font-display text-2xl leading-snug text-ink">{view.title}</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {programme.certificationEnabled ? (
            <Badge className="gap-1 border-teal/20 bg-teal-mist text-teal-deep">
              <Award aria-hidden className="size-3" /> {t('card.certificationOn')}
            </Badge>
          ) : (
            <Badge variant="outline" className="gap-1 text-muted-foreground">
              <BadgeX aria-hidden className="size-3" /> {t('card.noCertificate')}
            </Badge>
          )}
          <Badge variant="outline">{tr(programme.enrolmentMode.label, i18n.language)}</Badge>
        </div>
        <dl className="mt-auto grid grid-cols-4 gap-2 border-t pt-4">
          {(
            [
              ['enrolments', programme.enrolments.toLocaleString(locale)],
              ['completed', `${rate}%`],
              ['paths', String(programme.paths)],
              [
                'certificates',
                programme.canCertify
                  ? programme.certificates.toLocaleString(locale)
                  : tc('status.none'),
              ],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="grid gap-0.5">
              <dt className="text-[11px] text-muted-foreground">{t(`card.${label}`)}</dt>
              <dd className="font-display text-xl tabular-nums text-ink">{value}</dd>
            </div>
          ))}
        </dl>
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-teal">
          <Pencil aria-hidden className="size-3.5" /> {t('card.editPreview')}
        </span>
      </div>
    </motion.button>
  )
}
