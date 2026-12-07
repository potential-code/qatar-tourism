import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { tr } from '@/i18n/localised'

export interface Crumb {
  label: string
  to?: string
}

/** Crumb labels are shown through `tr()`, so an English seed title shows its Arabic variant. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const { t, i18n } = useTranslation('learner')
  return (
    <nav aria-label={t('shell.breadcrumb')}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        {items.map((item, i) => {
          const last = i === items.length - 1
          return (
            <Fragment key={item.to ?? item.label}>
              <li>
                {item.to && !last ? (
                  <Link to={item.to as never} className="transition-colors hover:text-teal">
                    {tr(item.label, i18n.language)}
                  </Link>
                ) : (
                  <span
                    aria-current={last ? 'page' : undefined}
                    className={last ? 'text-ink' : undefined}
                  >
                    {tr(item.label, i18n.language)}
                  </span>
                )}
              </li>
              {!last ? (
                <li aria-hidden>
                  <ChevronRight className="size-3.5 rtl:-scale-x-100" />
                </li>
              ) : null}
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}
