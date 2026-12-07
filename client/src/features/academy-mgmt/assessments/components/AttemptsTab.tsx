import { useQuery } from '@tanstack/react-query'
import { Eye, Timer } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { tr } from '@/i18n/localised'
import { OptionSelect } from '../../hub/components/OptionSelect'
import { Pager } from '../../hub/components/Pager'
import { ErrorPanel, TableSkeleton } from '../../hub/components/QueryStates'
import { StatusPill, type Tone } from '../../hub/components/StatusPill'
import { TableFrame } from '../../hub/components/TableFrame'
import { type AttemptFilter, attemptsQuery } from '../queries/assessments.queries'
import { instant, toOptions, useAssessLabels } from '../utils/labels'
import { AttemptDetailSheet } from './AttemptDetailSheet'

const OUTCOMES: Record<string, { tone: Tone }> = {
  passed: { tone: 'good' },
  not_passed: { tone: 'bad' },
  in_progress: { tone: 'warn' },
  baseline: { tone: 'info' },
}

type OutcomeKey = 'passed' | 'not_passed' | 'in_progress' | 'baseline'
const isOutcome = (value: string): value is OutcomeKey => value in OUTCOMES

/** Attempts: every Pre and Post attempt, with its outcome, language and rule version. */
export function AttemptsTab() {
  const { t, i18n } = useTranslation('integrations')
  const L = useAssessLabels()
  const outcomeLabel = (value: string) =>
    isOutcome(value) ? t(`assess.attempts.outcomes.${value}`) : value
  const [filter, setFilter] = useState<AttemptFilter>({ page: 1, pageSize: 25 })
  const [openId, setOpenId] = useState<string | null>(null)
  const query = useQuery(attemptsQuery(filter))
  const patch = (next: Partial<AttemptFilter>) =>
    setFilter((prev) => ({ ...prev, page: 1, ...next }))

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="grid gap-1">
          <Label htmlFor="attempt-search" className="text-xs text-muted-foreground">
            {t('assess.attempts.search')}
          </Label>
          <Input
            id="attempt-search"
            placeholder={t('assess.attempts.searchPlaceholder')}
            value={filter.search ?? ''}
            onChange={(e) => patch({ search: e.target.value || undefined })}
            className="h-9 w-64"
          />
        </div>
        <Select
          label={t('assess.attempts.programme')}
          value={filter.programme ?? null}
          onChange={(v) => patch({ programme: (v as AttemptFilter['programme']) ?? undefined })}
          options={[
            { value: 'A', label: t('assess.labels.programA') },
            { value: 'B', label: t('assess.labels.programB') },
          ]}
        />
        <Select
          label={t('assess.attempts.assessment')}
          value={filter.kind ?? null}
          onChange={(v) => patch({ kind: (v as AttemptFilter['kind']) ?? undefined })}
          options={toOptions(L.kind)}
        />
        <Select
          label={t('assess.attempts.outcome')}
          value={filter.outcome ?? null}
          onChange={(v) => patch({ outcome: (v as AttemptFilter['outcome']) ?? undefined })}
          options={Object.keys(OUTCOMES).map((value) => ({ value, label: outcomeLabel(value) }))}
        />
        <Select
          label={t('assess.attempts.language')}
          value={filter.language ?? null}
          onChange={(v) => patch({ language: (v as AttemptFilter['language']) ?? undefined })}
          options={toOptions(L.language)}
        />
      </div>

      {query.isPending ? (
        <TableSkeleton rows={8} cols={7} />
      ) : query.isError ? (
        <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card">
          <TableFrame label={t('assess.attempts.tableLabel')}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('assess.attempts.cols.learner')}</TableHead>
                  <TableHead>{t('assess.attempts.cols.programme')}</TableHead>
                  <TableHead>{t('assess.attempts.cols.assessment')}</TableHead>
                  <TableHead className="text-end">{t('assess.attempts.cols.attempt')}</TableHead>
                  <TableHead>{t('assess.attempts.cols.language')}</TableHead>
                  <TableHead className="text-end">{t('assess.attempts.cols.score')}</TableHead>
                  <TableHead>{t('assess.attempts.cols.outcome')}</TableHead>
                  <TableHead>{t('assess.attempts.cols.submitted')}</TableHead>
                  <TableHead className="text-end">{t('assess.attempts.cols.detail')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.data.items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="py-8 text-center text-muted-foreground">
                      {t('assess.attempts.empty')}
                    </TableCell>
                  </TableRow>
                ) : (
                  query.data.items.map((a) => {
                    const outcome = OUTCOMES[a.outcome]
                    return (
                      <TableRow key={a.id}>
                        <TableCell className="whitespace-nowrap">
                          <p className="font-medium text-ink">{tr(a.learnerName, i18n.language)}</p>
                          <p className="text-xs text-muted-foreground">{a.displayId}</p>
                        </TableCell>
                        <TableCell>{a.programme}</TableCell>
                        <TableCell>
                          {a.kind === 'pre' ? L.kindShort.pre : L.kindShort.post}
                        </TableCell>
                        <TableCell className="text-end tabular-nums">{a.attemptNo}</TableCell>
                        <TableCell>{L.language[a.language]}</TableCell>
                        <TableCell className="text-end tabular-nums">
                          {a.score === null ? t('assess.attempts.none') : `${a.score}%`}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap items-center gap-1">
                            <StatusPill tone={outcome?.tone ?? 'neutral'}>
                              {outcomeLabel(a.outcome)}
                            </StatusPill>
                            {a.autoSubmitted ? (
                              <StatusPill tone="warn">
                                <Timer aria-hidden className="size-3" />{' '}
                                {t('assess.attempts.timedOut')}
                              </StatusPill>
                            ) : null}
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          {instant(a.submittedAt)}
                        </TableCell>
                        <TableCell className="text-end">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setOpenId(a.id)}
                            aria-label={t('assess.attempts.viewAria', {
                              no: a.attemptNo,
                              name: tr(a.learnerName, i18n.language),
                            })}
                          >
                            <Eye /> {t('assess.attempts.view')}
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </TableFrame>
          <Pager
            page={query.data.page}
            pageSize={query.data.pageSize}
            total={query.data.total}
            onPage={(page) => setFilter((prev) => ({ ...prev, page }))}
            onPageSize={(pageSize) => setFilter((prev) => ({ ...prev, page: 1, pageSize }))}
            noun="attempts"
          />
        </div>
      )}
      <AttemptDetailSheet attemptId={openId} onClose={() => setOpenId(null)} />
    </div>
  )
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string | null
  onChange: (value: string | null) => void
  options: { value: string; label: string }[]
}) {
  const { t } = useTranslation('integrations')
  return (
    <div className="grid gap-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <OptionSelect
        value={value}
        onChange={onChange}
        options={options}
        allowNone
        noneLabel={t('assess.labels.all')}
        placeholder={t('assess.labels.all')}
        ariaLabel={label}
        className="h-9 w-40 rounded-lg bg-white"
      />
    </div>
  )
}
