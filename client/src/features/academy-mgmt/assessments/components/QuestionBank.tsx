import { useQuery } from '@tanstack/react-query'
import { CircleCheck, Pencil, Plus, Rocket } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { tr } from '@/i18n/localised'
import { ApiError } from '@/lib/api-error'
import { OptionSelect } from '../../hub/components/OptionSelect'
import { ErrorPanel, TableSkeleton } from '../../hub/components/QueryStates'
import { StatusPill } from '../../hub/components/StatusPill'
import { TableFrame } from '../../hub/components/TableFrame'
import {
  type QuestionListItem,
  questionsQuery,
  usePublishQuestion,
} from '../queries/assessments.queries'
import { toOptions, useAssessLabels } from '../utils/labels'
import { QuestionEditor } from './QuestionEditor'

type Filters = {
  competency: string | null
  difficulty: string | null
  language: string | null
  status: string | null
}

const EMPTY: Filters = { competency: null, difficulty: null, language: null, status: null }

/** Question Banks: every version of every variant, filterable. Editing a published item makes the next version. */
export function QuestionBank() {
  const { t, i18n } = useTranslation('integrations')
  const L = useAssessLabels()
  const query = useQuery(questionsQuery())
  const publish = usePublishQuestion()
  const [filters, setFilters] = useState<Filters>(EMPTY)
  const [allVersions, setAllVersions] = useState(false)
  const [editing, setEditing] = useState<QuestionListItem | 'new' | null>(null)

  const rows = useMemo(
    () =>
      (query.data?.items ?? []).filter(
        (q) =>
          (allVersions || q.isLatest) &&
          (!filters.competency || q.competency === filters.competency) &&
          (!filters.difficulty || q.difficulty === filters.difficulty) &&
          (!filters.language || q.language === filters.language) &&
          (!filters.status || q.status === filters.status),
      ),
    [query.data, filters, allVersions],
  )

  const set = (key: keyof Filters) => (value: string | null) =>
    setFilters((prev) => ({ ...prev, [key]: value }))

  const publishRow = (row: QuestionListItem) =>
    publish.mutate(row.id, {
      onSuccess: () =>
        toast.success(
          t('assess.bank.publishedToast', { id: row.questionId, version: row.version }),
          {
            description: t('assess.bank.publishedToastDescription'),
          },
        ),
      onError: (e) =>
        toast.error(
          e instanceof ApiError ? tr(e.message, i18n.language) : t('assess.bank.publishFailed'),
        ),
    })

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <FilterSelect
          label={t('assess.bank.filters.competency')}
          value={filters.competency}
          onChange={set('competency')}
          options={toOptions(L.competency)}
        />
        <FilterSelect
          label={t('assess.bank.filters.difficulty')}
          value={filters.difficulty}
          onChange={set('difficulty')}
          options={toOptions(L.difficulty)}
        />
        <FilterSelect
          label={t('assess.bank.filters.language')}
          value={filters.language}
          onChange={set('language')}
          options={toOptions(L.language)}
        />
        <FilterSelect
          label={t('assess.bank.filters.status')}
          value={filters.status}
          onChange={set('status')}
          options={toOptions(L.status)}
        />
        <div className="flex items-center gap-2 pb-2">
          <Switch id="all-versions" checked={allVersions} onCheckedChange={setAllVersions} />
          <Label htmlFor="all-versions">{t('assess.bank.showEarlier')}</Label>
        </div>
        <Button className="ms-auto" onClick={() => setEditing('new')}>
          <Plus /> {t('assess.bank.newQuestion')}
        </Button>
      </div>

      {query.data ? (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {t('assess.bank.summary', {
            shared: query.data.summary.shared,
            published: query.data.summary.published,
            drafts: query.data.summary.drafts,
            shown: rows.length,
          })}
        </p>
      ) : null}

      {query.isPending ? (
        <TableSkeleton rows={8} cols={7} />
      ) : query.isError ? (
        <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <TableFrame label={t('assess.bank.tableLabel')}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('assess.bank.cols.question')}</TableHead>
                <TableHead>{t('assess.bank.cols.prompt')}</TableHead>
                <TableHead>{t('assess.bank.cols.competency')}</TableHead>
                <TableHead>{t('assess.bank.cols.difficulty')}</TableHead>
                <TableHead>{t('assess.bank.cols.type')}</TableHead>
                <TableHead className="text-end">{t('assess.bank.cols.points')}</TableHead>
                <TableHead>{t('assess.bank.cols.version')}</TableHead>
                <TableHead>{t('assess.bank.cols.status')}</TableHead>
                <TableHead className="text-end">{t('assess.bank.cols.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="py-8 text-center text-muted-foreground">
                    {t('assess.bank.empty')}
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((q) => (
                  <TableRow key={q.id}>
                    <TableCell className="whitespace-nowrap">
                      <p className="font-medium text-ink">{q.questionId}</p>
                      <p className="text-xs text-muted-foreground">
                        {q.sharedId} · {L.language[q.language]}
                      </p>
                    </TableCell>
                    <TableCell className="max-w-md">
                      <p
                        lang={q.language}
                        dir={q.language === 'ar' ? 'rtl' : 'ltr'}
                        className="line-clamp-2 text-sm"
                      >
                        {q.prompt}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                        <CircleCheck aria-hidden className="size-3 text-success" />
                        {t('assess.bank.correct', { keys: q.correct.join(', ') })}
                        {q.attemptsUsing > 0
                          ? t('assess.bank.usedIn', { count: q.attemptsUsing })
                          : ''}
                      </p>
                    </TableCell>
                    <TableCell>{L.competency[q.competency]}</TableCell>
                    <TableCell>{L.difficulty[q.difficulty]}</TableCell>
                    <TableCell>{L.type[q.type]}</TableCell>
                    <TableCell className="text-end tabular-nums">{q.points}</TableCell>
                    <TableCell className="tabular-nums">v{q.version}</TableCell>
                    <TableCell>
                      <StatusPill tone={q.status === 'published' ? 'good' : 'warn'}>
                        {L.status[q.status]}
                      </StatusPill>
                    </TableCell>
                    <TableCell className="text-end whitespace-nowrap">
                      {q.status === 'draft' ? (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={publish.isPending}
                          onClick={() => publishRow(q)}
                        >
                          <Rocket /> {t('assess.bank.publish')}
                        </Button>
                      ) : null}{' '}
                      {q.isLatest ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditing(q)}
                          aria-label={t('assess.bank.editAria', { id: q.questionId })}
                        >
                          <Pencil /> {t('assess.bank.edit')}
                        </Button>
                      ) : null}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableFrame>
      )}
      <QuestionEditor target={editing} onClose={() => setEditing(null)} />
    </div>
  )
}

function FilterSelect({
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
