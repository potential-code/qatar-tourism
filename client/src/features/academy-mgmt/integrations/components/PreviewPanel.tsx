import { useMutation, useQueryClient } from '@tanstack/react-query'
import { type Eye, LogIn, ShieldAlert, ShieldCheck, UserRound, Users } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SimulatedTag } from '@/components/layout/SimulatedTag'
import { Button } from '@/components/ui/button'
import { tr } from '@/i18n/localised'
import {
  type AccessPreview,
  type PreviewPersona,
  previewAccess,
} from '@/services/integrations/access.service'
import { Panel } from '../../hub/components/Panel'
import { StatusPill } from '../../hub/components/StatusPill'
import { errorMessage } from '../queries/integrations.queries'
import { type FlowStatus, FlowStrip } from './FlowStrip'

const PERSONAS: {
  persona: PreviewPersona
  label: 'learner' | 'trainer' | 'visitor'
  icon: typeof Eye
}[] = [
  { persona: 'learner', label: 'learner', icon: UserRound },
  { persona: 'trainer', label: 'trainer', icon: Users },
  { persona: 'visitor', label: 'visitor', icon: LogIn },
]

/**
 * An in-page simulated preview. It evaluates the Academy's access rule for a persona and shows
 * the outcome; it never switches the real session.
 */
export function PreviewPanel() {
  const { t } = useTranslation('integrations')
  const client = useQueryClient()
  const [result, setResult] = useState<AccessPreview | null>(null)
  const run = useMutation({
    mutationFn: (persona: PreviewPersona) => previewAccess(persona),
    onSuccess: (data) => {
      setResult(data)
      client.invalidateQueries({ queryKey: ['admin', 'integrations', 'audit'] })
    },
  })

  return (
    <Panel
      title={t('integ.preview.title')}
      description={t('integ.preview.description')}
      action={<SimulatedTag label={t('integ.preview.demoState')} />}
    >
      <div className="grid gap-5">
        <div className="flex flex-wrap gap-2">
          {PERSONAS.map(({ persona, label, icon: Icon }) => (
            <Button
              key={persona}
              variant="outline"
              disabled={run.isPending}
              onClick={() => run.mutate(persona)}
            >
              <Icon /> {t(`integ.preview.${label}`)}
            </Button>
          ))}
          <Button variant="ghost" disabled={run.isPending} onClick={() => run.mutate('unassigned')}>
            <ShieldAlert /> {t('integ.preview.unassigned')}
          </Button>
        </div>
        {run.isError ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            {errorMessage(run.error)}
          </p>
        ) : null}
        {result ? (
          <PreviewResult result={result} />
        ) : (
          <p className="text-sm text-muted-foreground">{t('integ.preview.prompt')}</p>
        )}
      </div>
    </Panel>
  )
}

function PreviewResult({ result }: { result: AccessPreview }) {
  const { t, i18n } = useTranslation('integrations')
  const lang = i18n.language
  const statuses = result.steps.map((s) => s.status as FlowStatus)
  const ok = result.outcome === 'launched'
  return (
    <div className="grid gap-4" aria-live="polite">
      <div className="flex flex-wrap items-center gap-3">
        <StatusPill tone={ok ? 'good' : result.outcome === 'sign_in_required' ? 'warn' : 'bad'}>
          {ok
            ? t('integ.preview.allowed')
            : result.outcome === 'sign_in_required'
              ? t('integ.preview.signInRequired')
              : t('integ.preview.denied')}
        </StatusPill>
        <p className="text-sm font-medium text-ink">{tr(result.demoUser, lang)}</p>
      </div>
      <p className="text-sm text-ink/80">{tr(result.headline, lang)}</p>
      <FlowStrip statuses={statuses} details={result.steps.map((s) => tr(s.detail, lang))} />
      {result.content ? (
        <div className="grid gap-1 rounded-xl border bg-sand/50 p-4 text-sm">
          <p className="flex items-center gap-2 font-medium text-ink">
            <ShieldCheck aria-hidden className="size-4 text-teal" />
            {tr(result.content.title, lang)} (
            {lang === 'ar' &&
            i18n.exists(`integ.hosting.languages.${result.content.language}`, {
              ns: 'integrations',
            })
              ? t(`integ.hosting.languages.${result.content.language}` as never)
              : result.content.language}
            )
          </p>
          <p dir="ltr" className="break-all text-start font-mono text-xs text-muted-foreground">
            {result.content.protectedUrl}
          </p>
          <p className="text-xs text-muted-foreground">{t('integ.preview.exampleAddress')}</p>
        </div>
      ) : null}
      {result.persona === 'visitor' ? (
        <div className="rounded-xl border border-dashed p-4 text-sm">
          <p className="font-medium text-ink">{t('integ.preview.signInTitle')}</p>
          <p className="text-muted-foreground">{t('integ.preview.signInBody')}</p>
        </div>
      ) : null}
      {result.cohorts.length > 0 ? (
        <div className="grid gap-2">
          <p className="text-sm font-medium text-ink">{t('integ.preview.cohorts')}</p>
          <ul className="grid gap-1 text-sm text-ink/80">
            {result.cohorts.map((c) => (
              <li key={c.code}>
                {t('integ.preview.cohortLine', {
                  code: c.code,
                  title: tr(c.title, lang),
                  count: c.learners,
                })}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {result.exports.length > 0 ? (
        <div className="grid gap-2">
          <p className="text-sm font-medium text-ink">{t('integ.preview.exports')}</p>
          <ul className="grid gap-1.5">
            {result.exports.map((e) => (
              <li key={e.label} className="flex flex-wrap items-center gap-2 text-sm">
                <StatusPill tone={e.allowed ? 'good' : 'bad'}>
                  {e.allowed ? t('integ.preview.allowedRestricted') : t('integ.preview.blocked')}
                </StatusPill>
                <span>{tr(e.label, lang)}</span>
                <span className="text-xs text-muted-foreground">{tr(e.reason, lang)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
