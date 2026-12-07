import { Languages } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { tr } from '@/i18n/localised'
import { ApiError } from '@/lib/api-error'
import { Panel } from '../../hub/components/Panel'
import { StatusPill } from '../../hub/components/StatusPill'
import { previewRule, type RuleConfig } from '../queries/assessments.queries'
import { useAssessLabels } from '../utils/labels'

type Preview = Awaited<ReturnType<typeof previewRule>>

/** Preview: a trial draw with the rule as configured, and the rule explained in words. Nothing is saved. */
export function RulePreview({ config }: { config: RuleConfig }) {
  const { t, i18n } = useTranslation('integrations')
  const L = useAssessLabels()
  const [language, setLanguage] = useState<'en' | 'ar'>('en')
  const [result, setResult] = useState<Preview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const run = async (lang: 'en' | 'ar') => {
    setPending(true)
    setError(null)
    setLanguage(lang)
    try {
      setResult(await previewRule(config, lang))
    } catch (e) {
      setResult(null)
      setError(e instanceof ApiError ? tr(e.message, i18n.language) : t('assess.preview.failed'))
    } finally {
      setPending(false)
    }
  }

  return (
    <Panel
      title={t('assess.preview.title')}
      description={t('assess.preview.description')}
      action={
        <div className="flex gap-2">
          <Button onClick={() => run(language)} disabled={pending}>
            {result ? t('assess.preview.drawAgain') : t('assess.preview.preview')}
          </Button>
          <Button
            variant="outline"
            onClick={() => run(language === 'en' ? 'ar' : 'en')}
            disabled={pending}
          >
            <Languages />{' '}
            {language === 'en' ? t('assess.preview.inArabic') : t('assess.preview.inEnglish')}
          </Button>
        </div>
      }
    >
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {!result && !error ? (
        <p className="text-sm text-muted-foreground">{t('assess.preview.empty')}</p>
      ) : null}
      {result ? (
        <div className="grid gap-5" aria-live="polite">
          <div>
            <h3 className="mb-2 text-sm font-medium text-ink">{t('assess.preview.ruleUsed')}</h3>
            <ul className="grid list-disc gap-1 ps-5 text-sm text-ink/80">
              {result.explanation.map((line) => (
                <li key={line}>{tr(line, i18n.language)}</li>
              ))}
            </ul>
          </div>
          {result.shortfalls.length > 0 ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              {t('assess.preview.shortfallIntro')}{' '}
              {result.shortfalls
                .map((s) =>
                  t('assess.preview.shortfallItem', {
                    competency: L.competency[s.competency],
                    difficulty:
                      s.difficulty === 'any'
                        ? t('assess.labels.anyDifficultyLower')
                        : i18n.language === 'ar'
                          ? L.difficulty[s.difficulty]
                          : s.difficulty,
                    requested: s.requested,
                    available: s.available,
                  }),
                )
                .join(i18n.language === 'ar' ? '؛ ' : '; ')}
              {t('assess.preview.shortfallOutro')}
            </div>
          ) : null}
          <div>
            <h3 className="mb-2 text-sm font-medium text-ink">
              {t('assess.preview.selected', {
                n: result.selected.length,
                points: result.totalPoints,
              })}
            </h3>
            <ol className="grid gap-2">
              {result.selected.map((q) => (
                <li key={q.questionId} className="rounded-lg border p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-ink tabular-nums">{q.position}.</span>
                    <span className="text-xs text-muted-foreground">{q.questionId}</span>
                    <StatusPill tone="info">{L.competency[q.competency]}</StatusPill>
                    <StatusPill tone="neutral">{L.difficulty[q.difficulty]}</StatusPill>
                    <span className="text-xs text-muted-foreground">
                      {L.type[q.type]} · {t('assess.preview.points', { count: q.points })} ·{' '}
                      {L.language[q.language]}
                    </span>
                  </div>
                  <p lang={q.language} dir={q.language === 'ar' ? 'rtl' : 'ltr'} className="mt-1.5">
                    {q.prompt}
                  </p>
                  <ol
                    lang={q.language}
                    dir={q.language === 'ar' ? 'rtl' : 'ltr'}
                    className="mt-1 grid list-[upper-alpha] gap-0.5 ps-5 pe-5 text-muted-foreground"
                  >
                    {q.options.map((text) => (
                      <li key={text}>{text}</li>
                    ))}
                  </ol>
                </li>
              ))}
            </ol>
          </div>
        </div>
      ) : null}
    </Panel>
  )
}
