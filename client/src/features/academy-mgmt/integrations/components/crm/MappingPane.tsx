import { useMutation, useQuery } from '@tanstack/react-query'
import { Pencil, TriangleAlert } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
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
import type { MappingPreview } from '@/services/crm/mapping'
import {
  type MappingPatch,
  type MappingRowView,
  previewCrmMapping,
  updateCrmMapping,
} from '@/services/crm-mapping.service'
import { Field } from '../../../hub/components/Field'
import { OptionSelect } from '../../../hub/components/OptionSelect'
import { Panel } from '../../../hub/components/Panel'
import { ErrorPanel, TableSkeleton } from '../../../hub/components/QueryStates'
import { StatusPill } from '../../../hub/components/StatusPill'
import { TableFrame } from '../../../hub/components/TableFrame'
import {
  crmMappingsQuery,
  errorMessage,
  useIntegrationMutation,
} from '../../queries/integrations.queries'
import { issueMap } from '../shared'

const DIRECTION_KEY = {
  crm_to_lms: 'crm.direction.crmToLms',
  lms_to_crm: 'crm.direction.lmsToCrm',
  both: 'crm.direction.bothWays',
} as const
const SYSTEMS = [
  { value: 'crm', label: 'CRM' },
  { value: 'lms', label: 'LMS' },
]
const DATA_TYPES = ['string', 'code', 'number', 'enum'] as const
type DataType = (typeof DATA_TYPES)[number]
const isDataType = (value: string): value is DataType => DATA_TYPES.includes(value as DataType)

/** Mapping text in the active language: data types, and transformations ("Copy", value maps). */
function useMappingText() {
  const { t, i18n } = useTranslation('integrations')
  const lang = i18n.language
  return {
    dataType: (value: string) => (isDataType(value) ? t(`crm.mapping.types.${value}`) : value),
    transformation: (value: string) =>
      value === 'Copy'
        ? t('crm.mapping.transforms.copy')
        : value === 'Trim'
          ? t('crm.mapping.transforms.trim')
          : tr(value, lang),
  }
}

/** Field Mapping: the rows, with an editor that previews the effect on a synthetic record. */
export function MappingPane() {
  const { t } = useTranslation('integrations')
  const text = useMappingText()
  const query = useQuery(crmMappingsQuery())
  const [editing, setEditing] = useState<MappingRowView | null>(null)
  return (
    <Panel
      title={t('crm.mapping.title')}
      description={t('crm.mapping.description')}
      bodyClassName="p-0"
    >
      {query.isPending ? (
        <TableSkeleton rows={6} cols={7} />
      ) : query.isError ? (
        <ErrorPanel error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <>
          {query.data.unmappedCodes.length > 0 ? (
            <p
              role="alert"
              className="flex items-start gap-2 border-b bg-warning/10 px-6 py-3 text-sm text-ink"
            >
              <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-warning" />
              {t('crm.mapping.unmapped', { codes: query.data.unmappedCodes.join(', ') })}
            </p>
          ) : null}
          <TableFrame label={t('crm.mapping.title')}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('crm.mapping.crmField')}</TableHead>
                  <TableHead>{t('crm.mapping.lmsField')}</TableHead>
                  <TableHead>{t('crm.mapping.dataType')}</TableHead>
                  <TableHead>{t('crm.mapping.direction')}</TableHead>
                  <TableHead>{t('crm.mapping.transformation')}</TableHead>
                  <TableHead>{t('crm.mapping.required')}</TableHead>
                  <TableHead>{t('crm.mapping.authoritative')}</TableHead>
                  <TableHead>
                    <span className="sr-only">{t('crm.mapping.actions')}</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.data.fields.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs" dir="ltr">
                      {r.crmField}
                    </TableCell>
                    <TableCell className="font-mono text-xs" dir="ltr">
                      {r.lmsField}
                    </TableCell>
                    <TableCell>{text.dataType(r.dataType)}</TableCell>
                    <TableCell>{t(DIRECTION_KEY[r.direction])}</TableCell>
                    <TableCell className="max-w-xs whitespace-normal">
                      {text.transformation(r.transformation)}
                    </TableCell>
                    <TableCell>{r.required ? t('crm.mapping.yes') : t('crm.mapping.no')}</TableCell>
                    <TableCell>
                      <StatusPill tone={r.authoritative === 'crm' ? 'info' : 'neutral'}>
                        {r.authoritative === 'crm' ? 'CRM' : 'LMS'}
                      </StatusPill>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditing(r)}
                        aria-label={t('crm.mapping.editLabel', { field: r.crmField })}
                      >
                        <Pencil /> {t('crm.mapping.edit')}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableFrame>
        </>
      )}
      <MappingEditor row={editing} onClose={() => setEditing(null)} />
    </Panel>
  )
}

function MappingEditor({ row, onClose }: { row: MappingRowView | null; onClose: () => void }) {
  const { t, i18n } = useTranslation('integrations')
  const lang = i18n.language
  const DIRECTIONS = (Object.keys(DIRECTION_KEY) as (keyof typeof DIRECTION_KEY)[]).map(
    (value) => ({ value, label: t(DIRECTION_KEY[value]) }),
  )
  const [draft, setDraft] = useState<MappingPatch>({})
  const [sample, setSample] = useState('')
  const [preview, setPreview] = useState<MappingPreview | null>(null)

  useEffect(() => {
    if (row) {
      setDraft({
        lmsField: row.lmsField,
        dataType: row.dataType,
        direction: row.direction,
        transformation: row.transformation,
        required: row.required,
        authoritative: row.authoritative,
      })
      setSample(row.sample)
      setPreview(null)
    }
  }, [row])

  const run = useMutation({
    mutationFn: () => previewCrmMapping(row?.id ?? '', draft, sample),
    onSuccess: setPreview,
  })
  const save = useIntegrationMutation(
    () => updateCrmMapping(row?.id ?? '', draft),
    t('crm.mapping.saved'),
  )
  const errors = Object.fromEntries(
    Object.entries(issueMap(save.error ?? run.error)).map(([k, v]) => [k, tr(v, lang)]),
  )

  return (
    <Dialog open={row !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal">
            {t('crm.mapping.editTitle', { field: row?.crmField ?? '' })}
          </DialogTitle>
          <DialogDescription>{t('crm.mapping.editDescription')}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="map-lms" label={t('crm.mapping.lmsField')} error={errors.lmsField}>
            <Input
              id="map-lms"
              dir="ltr"
              value={draft.lmsField ?? ''}
              onChange={(e) => setDraft({ ...draft, lmsField: e.target.value })}
            />
          </Field>
          <Field id="map-type" label={t('crm.mapping.dataType')}>
            <Input
              id="map-type"
              dir="ltr"
              value={draft.dataType ?? ''}
              onChange={(e) => setDraft({ ...draft, dataType: e.target.value })}
            />
          </Field>
          <Field id="map-direction" label={t('crm.mapping.direction')} error={errors.direction}>
            <OptionSelect
              id="map-direction"
              value={draft.direction}
              onChange={(v) =>
                v && setDraft({ ...draft, direction: v as MappingPatch['direction'] })
              }
              options={DIRECTIONS}
            />
          </Field>
          <Field id="map-auth" label={t('crm.mapping.authoritative')} error={errors.authoritative}>
            <OptionSelect
              id="map-auth"
              value={draft.authoritative}
              onChange={(v) =>
                v && setDraft({ ...draft, authoritative: v as MappingPatch['authoritative'] })
              }
              options={SYSTEMS}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field
              id="map-transform"
              label={t('crm.mapping.transformation')}
              hint={t('crm.mapping.transformHint')}
              error={errors.transformation}
            >
              <Input
                id="map-transform"
                dir="ltr"
                value={draft.transformation ?? ''}
                onChange={(e) => setDraft({ ...draft, transformation: e.target.value })}
              />
            </Field>
          </div>
          <div className="flex items-center gap-3">
            <Switch
              id="map-required"
              checked={draft.required ?? false}
              onCheckedChange={(v) => setDraft({ ...draft, required: v })}
            />
            <Label htmlFor="map-required">{t('crm.mapping.required')}</Label>
          </div>
        </div>

        <div className="grid gap-3 rounded-xl border bg-sand/50 p-4">
          <p className="text-sm font-medium text-ink">{t('crm.mapping.previewTitle')}</p>
          <div className="flex flex-wrap items-end gap-3">
            <div className="grid min-w-52 grow gap-1.5">
              <Label htmlFor="map-sample">{t('crm.mapping.sample')}</Label>
              <Input id="map-sample" value={sample} onChange={(e) => setSample(e.target.value)} />
            </div>
            <Button
              type="button"
              variant="outline"
              disabled={run.isPending}
              onClick={() => run.mutate()}
            >
              {t('crm.mapping.previewButton')}
            </Button>
          </div>
          {run.isError ? (
            <p role="alert" className="text-sm font-medium text-destructive">
              {tr(errorMessage(run.error), lang)}
            </p>
          ) : null}
          {preview ? (
            <div className="grid gap-2 text-sm" aria-live="polite">
              <p>
                <span className="text-muted-foreground">{t('crm.mapping.result')}</span>
                <span className="font-mono">
                  {preview.output === null ? t('crm.mapping.noValue') : String(preview.output)}
                </span>
              </p>
              <p>{tr(preview.effect, lang)}</p>
              <p>
                <span className="text-muted-foreground">{t('crm.mapping.authoritativeLabel')}</span>
                <span className="font-medium">{preview.authoritativeLabel}</span>
              </p>
              {preview.conflicts.length > 0 ? (
                <ul className="grid gap-1.5">
                  {preview.conflicts.map((c) => (
                    <li key={c} className="flex items-start gap-2 text-destructive">
                      <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
                      <span>
                        <span className="font-medium">{t('crm.mapping.conflict')}</span>
                        {tr(c, lang)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-success">{t('crm.mapping.noConflicts')}</p>
              )}
            </div>
          ) : null}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            {t('crm.mapping.cancel')}
          </Button>
          <Button
            disabled={save.isPending}
            onClick={() => save.mutate(undefined, { onSuccess: onClose })}
          >
            {save.isPending ? t('crm.mapping.saving') : t('crm.mapping.save')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
