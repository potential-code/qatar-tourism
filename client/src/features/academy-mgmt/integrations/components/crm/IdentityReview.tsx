import { useMutation, useQuery } from '@tanstack/react-query'
import { UserSearch } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { tr } from '@/i18n/localised'
import {
  type IdentityCandidate,
  type IdentityReviewItem,
  linkCrmIdentity,
  searchLearners,
} from '@/services/crm-mapping.service'
import { Panel } from '../../../hub/components/Panel'
import { StatusPill } from '../../../hub/components/StatusPill'
import { identityReviewQuery, useIntegrationMutation } from '../../queries/integrations.queries'

function Candidate({
  item,
  c,
  onLinked,
}: {
  item: IdentityReviewItem
  c: IdentityCandidate
  onLinked: () => void
}) {
  const { t, i18n } = useTranslation('integrations')
  const lang = i18n.language
  const link = useIntegrationMutation(
    () =>
      linkCrmIdentity(
        item.mappingId,
        c.userId,
        `Confirmed match with ${c.display} (${c.basis.toLowerCase()})`,
      ),
    t('crm.identity.linked', { ext: item.externalLearnerId, display: c.display }),
  )
  return (
    <li className="grid gap-2 rounded-lg border bg-card p-3 text-sm sm:grid-cols-[1fr_auto] sm:items-center">
      <div className="grid gap-0.5">
        <p className="font-medium text-ink">
          {tr(c.name, lang)} ({c.display})
        </p>
        <p className="text-xs text-muted-foreground">
          {c.email} · {tr(c.basis, lang)}
        </p>
        {c.linkedTo ? (
          <p className="text-xs text-destructive">
            {t('crm.identity.alreadyLinked', { id: c.linkedTo })}
          </p>
        ) : null}
      </div>
      <Button
        size="sm"
        variant="outline"
        disabled={Boolean(c.linkedTo) || link.isPending}
        onClick={() => link.mutate(undefined, { onSuccess: onLinked })}
        aria-label={t('crm.identity.linkLabel', {
          ext: item.externalLearnerId,
          display: c.display,
        })}
      >
        {t('crm.identity.link')}
      </Button>
    </li>
  )
}

function ReviewItem({ item }: { item: IdentityReviewItem }) {
  const { t, i18n } = useTranslation('integrations')
  const [term, setTerm] = useState('')
  const search = useMutation({ mutationFn: (q: string) => searchLearners(q) })
  return (
    <li className="grid gap-3 rounded-xl border p-4">
      <div className="flex flex-wrap items-center gap-3">
        <p className="font-medium text-ink">{item.externalLearnerId}</p>
        <StatusPill tone="warn">{t('crm.identity.needsReview')}</StatusPill>
        {item.crmRecord ? (
          <span className="text-sm text-muted-foreground">
            {t('crm.identity.crmRecord', {
              name: tr(item.crmRecord.name, i18n.language),
              email: item.crmRecord.email,
            })}
          </span>
        ) : null}
      </div>
      {item.waitingEvents.length > 0 ? (
        <p className="text-xs text-muted-foreground">
          {t('crm.identity.waiting', {
            ids: item.waitingEvents.join(i18n.language === 'ar' ? '، ' : ', '),
          })}
        </p>
      ) : null}
      <div>
        <p className="mb-1.5 text-sm font-medium text-ink">{t('crm.identity.proposed')}</p>
        {item.candidates.length > 0 ? (
          <ul className="grid gap-2">
            {item.candidates.map((c) => (
              <Candidate key={c.userId} item={item} c={c} onLinked={() => search.reset()} />
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">{t('crm.identity.noProposal')}</p>
        )}
      </div>
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          search.mutate(term)
        }}
      >
        <div className="grid min-w-52 grow gap-1.5">
          <label htmlFor={`search-${item.mappingId}`} className="text-sm font-medium text-ink">
            {t('crm.identity.search')}
          </label>
          <Input
            id={`search-${item.mappingId}`}
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder={t('crm.identity.searchPlaceholder')}
          />
        </div>
        <Button
          type="submit"
          variant="outline"
          disabled={search.isPending || term.trim().length < 2}
        >
          <UserSearch /> {t('crm.identity.searchButton')}
        </Button>
      </form>
      {search.data ? (
        search.data.length > 0 ? (
          <ul className="grid gap-2">
            {search.data.map((c) => (
              <Candidate key={c.userId} item={item} c={c} onLinked={() => search.reset()} />
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">{t('crm.identity.notFound')}</p>
        )
      ) : null}
    </li>
  )
}

/** The identity review queue for missing or ambiguous matches. A duplicate is never created. */
export function IdentityReview() {
  const { t } = useTranslation('integrations')
  const query = useQuery(identityReviewQuery())
  return (
    <Panel title={t('crm.identity.title')} description={t('crm.identity.description')}>
      {query.isPending ? (
        <p className="text-sm text-muted-foreground">{t('crm.identity.loading')}</p>
      ) : query.isError ? (
        <p role="alert" className="text-sm text-destructive">
          {t('crm.identity.loadError')}
        </p>
      ) : query.data.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('crm.identity.empty')}</p>
      ) : (
        <ul className="grid gap-4">
          {query.data.map((item) => (
            <ReviewItem key={item.mappingId} item={item} />
          ))}
        </ul>
      )}
    </Panel>
  )
}
