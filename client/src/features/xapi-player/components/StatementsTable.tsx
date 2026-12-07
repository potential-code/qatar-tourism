import { useTranslation } from 'react-i18next'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { tr as seedText } from '@/i18n/localised'
import { qatarDateTime } from '@/lib/format/qatar-time'
import type { StatementView } from '@/services/xapi.service'

type ResultWords = {
  completed: string
  success: string
  notSuccessful: string
  score: (n: number) => string
  sep: string
}

const ENGLISH_RESULT: ResultWords = {
  completed: 'completed',
  success: 'success',
  notSuccessful: 'not successful',
  score: (n) => `score ${n}%`,
  sep: ', ',
}

/** A compact summary of an xAPI result object: response, success, score. */
export function resultSummary(
  result: Record<string, unknown> | null,
  words: ResultWords = ENGLISH_RESULT,
): string {
  if (!result) return '-'
  const parts: string[] = []
  if (typeof result.response === 'string') parts.push(result.response)
  if (result.completion === true) parts.push(words.completed)
  if (result.success === true) parts.push(words.success)
  if (result.success === false) parts.push(words.notSuccessful)
  const score = result.score as { scaled?: number } | undefined
  if (typeof score?.scaled === 'number') parts.push(words.score(Math.round(score.scaled * 100)))
  return parts.length > 0 ? parts.join(words.sep) : '-'
}

/**
 * The simulated learning record store as a table: actor, verb, activity, timestamp, result.
 * Statements are labelled simulated by the caller. Learners see their own rows; the admin
 * tracking test shows the actor column too.
 */
export function StatementsTable({
  items,
  showActor = false,
  learner = false,
}: {
  items: StatementView[]
  showActor?: boolean
  /** Use the learner-portal (translated) headings and empty message. */
  learner?: boolean
}) {
  const { t, i18n } = useTranslation('content')
  const words: ResultWords = learner
    ? {
        completed: t('result.completed'),
        success: t('result.success'),
        notSuccessful: t('result.notSuccessful'),
        score: (n) => t('result.score', { n }),
        sep: t('result.sep'),
      }
    : ENGLISH_RESULT
  const head = (key: 'colVerb' | 'colActivity' | 'colTime' | 'colResult', english: string) =>
    learner ? t(`player.${key}`) : english
  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {learner
          ? t('player.noStatements')
          : 'No statements yet. Launch the activity to create some.'}
      </p>
    )
  }
  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            {showActor ? <TableHead>Actor</TableHead> : null}
            <TableHead>{head('colVerb', 'Verb')}</TableHead>
            <TableHead>{head('colActivity', 'Activity')}</TableHead>
            <TableHead>{head('colTime', 'Timestamp')}</TableHead>
            <TableHead>{head('colResult', 'Result')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((row) => (
            <TableRow key={row.id}>
              {showActor ? (
                <TableCell className="whitespace-nowrap">
                  <span className="font-medium text-ink">{row.actorName}</span>
                  <span className="block text-xs text-muted-foreground" dir="ltr">
                    {row.actorAccount}
                  </span>
                </TableCell>
              ) : null}
              <TableCell className="font-medium text-ink" dir="ltr">
                {row.verb}
              </TableCell>
              <TableCell
                className="max-w-[16rem] truncate text-xs"
                dir="auto"
                title={row.activityId}
              >
                {learner ? seedText(row.activity, i18n.language) : row.activity}
              </TableCell>
              <TableCell className="whitespace-nowrap text-xs" dir="ltr">
                {qatarDateTime(row.timestamp, { label: false })}
              </TableCell>
              <TableCell className="text-xs">{resultSummary(row.result, words)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
