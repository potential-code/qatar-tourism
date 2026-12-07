import type { ProgrammeCode, RuleStatus } from '@shared/constants'
import type { RuleGroup } from '@shared/content/paths'
import type { PreviewRule } from '@shared/schemas/admin-paths'
import { Lock } from 'lucide-react'
import { type FormEvent, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { tr } from '@/i18n/localised'
import { useDebounced } from '../hooks/useDebounced'
import { useSaveRule } from '../queries/paths.queries'
import type { PathSummary, RuleRow } from '../types'
import { describeGroup } from '../utils/rules'
import { ConditionsEditor } from './ConditionsEditor'
import { MatchPreview } from './MatchPreview'

type Form = {
  name: string
  summary: string
  pathId: string
  priority: number
  status: RuleStatus
  conditions: RuleGroup
}

const toPreview = (rule: RuleRow): PreviewRule => ({
  id: rule.id,
  name: rule.name,
  programme: rule.programme,
  pathId: rule.pathId,
  priority: rule.priority,
  isDefault: rule.isDefault,
  conditions: rule.conditions as PreviewRule['conditions'],
  summary: rule.summary,
  status: rule.status,
})

/**
 * Create or edit an assignment rule, with a live preview of the unsaved rule set against a
 * learner's profile (brief §14 "preview the match before publishing").
 */
export function RuleEditorSheet({
  open,
  onOpenChange,
  programme,
  rule,
  rules,
  paths,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  programme: ProgrammeCode
  /** The rule being edited; undefined for a new rule. */
  rule?: RuleRow
  rules: RuleRow[]
  paths: PathSummary[]
}) {
  const { t, i18n } = useTranslation('integrations')
  const lang = i18n.language
  const save = useSaveRule()
  const published = paths.filter((p) => p.current)
  const [form, setForm] = useState<Form>(() => initial(rule, published))

  // biome-ignore lint/correctness/useExhaustiveDependencies: reset only when the sheet opens or a different rule is chosen
  useEffect(() => {
    if (open) setForm(initial(rule, published))
  }, [open, rule?.id])

  const isDefault = rule?.isDefault ?? false
  const draftRules = useMemo<PreviewRule[]>(() => {
    const edited: PreviewRule = {
      ...(rule ? { id: rule.id } : {}),
      name: form.name || 'Unsaved rule',
      programme,
      pathId: form.pathId,
      priority: form.priority,
      isDefault,
      conditions: form.conditions as PreviewRule['conditions'],
      summary: form.summary || 'Unsaved rule',
      status: form.status,
    }
    const others = rules.filter((r) => r.id !== rule?.id).map(toPreview)
    return form.pathId ? [...others, edited] : others
  }, [form, rules, rule, programme, isDefault])
  const previewRules = useDebounced(draftRules, 450)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    save.mutate(
      {
        id: rule?.id,
        input: {
          name: form.name,
          programme,
          pathId: form.pathId,
          priority: form.priority,
          isDefault,
          conditions: form.conditions as PreviewRule['conditions'],
          summary: form.summary,
          status: form.status,
        },
      },
      {
        onSuccess: () => {
          toast.success(rule ? t('paths.ruleEditor.updated') : t('paths.ruleEditor.created'))
          onOpenChange(false)
        },
        onError: (error) => toast.error(tr(error.message, lang)),
      },
    )
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 overflow-y-auto p-0 sm:max-w-[1040px]">
        <form onSubmit={submit} className="grid min-h-full grid-rows-[auto_1fr_auto]">
          <SheetHeader className="border-b px-6 py-5">
            <SheetTitle className="font-display text-2xl font-normal">
              {rule
                ? t('paths.ruleEditor.editTitle', { name: tr(rule.name, lang) })
                : t('paths.ruleEditor.newTitle', { programme })}
            </SheetTitle>
            <SheetDescription>{t('paths.ruleEditor.description')}</SheetDescription>
          </SheetHeader>

          <div className="grid gap-6 px-6 py-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <div className="grid content-start gap-5">
              <div className="grid gap-1.5">
                <Label htmlFor="rule-name">{t('paths.ruleEditor.name')}</Label>
                <Input
                  id="rule-name"
                  required
                  minLength={3}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="rule-summary">{t('paths.ruleEditor.wording')}</Label>
                <Input
                  id="rule-summary"
                  required
                  minLength={3}
                  value={form.summary}
                  placeholder={t('paths.ruleEditor.wordingPlaceholder')}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,0.7fr)_minmax(0,0.9fr)] gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="rule-path">{t('paths.ruleEditor.assignsPath')}</Label>
                  <Select
                    value={form.pathId}
                    onValueChange={(v) => setForm({ ...form, pathId: v })}
                  >
                    <SelectTrigger id="rule-path" className="w-full">
                      <SelectValue placeholder={t('paths.ruleEditor.choosePublished')} />
                    </SelectTrigger>
                    <SelectContent>
                      {published.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {tr(p.name, lang)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="rule-priority">{t('paths.ruleEditor.priority')}</Label>
                  <Input
                    id="rule-priority"
                    type="number"
                    min={0}
                    max={1000}
                    disabled={isDefault}
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: Number(e.target.value) || 0 })}
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="rule-status">{t('paths.ruleEditor.status')}</Label>
                  <Select
                    value={form.status}
                    disabled={isDefault}
                    onValueChange={(v) => setForm({ ...form, status: v as RuleStatus })}
                  >
                    <SelectTrigger id="rule-status" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="published">{t('paths.common.published')}</SelectItem>
                      <SelectItem value="draft">{t('paths.common.draft')}</SelectItem>
                      <SelectItem value="archived">{t('paths.common.archived')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {isDefault ? (
                <p className="flex items-start gap-2 rounded-lg bg-teal-mist/70 p-3 text-sm text-teal-deep">
                  <Lock aria-hidden className="mt-0.5 size-4 shrink-0" />
                  {t('paths.ruleEditor.defaultNote')}
                </p>
              ) : (
                <div className="grid gap-2">
                  <p className="text-sm font-medium">{t('paths.ruleEditor.conditions')}</p>
                  <ConditionsEditor
                    group={form.conditions}
                    onChange={(conditions) => setForm({ ...form, conditions })}
                  />
                  <p className="text-xs text-muted-foreground">
                    {t('paths.ruleEditor.readsAs', { text: describeGroup(form.conditions) })}
                  </p>
                </div>
              )}
            </div>

            <aside className="grid content-start gap-3 rounded-xl border bg-sand/50 p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg">{t('paths.ruleEditor.liveTitle')}</h3>
                <span className="rounded-full border border-maroon/20 bg-maroon-mist px-2 py-0.5 text-[11px] font-medium text-maroon-deep">
                  {t('paths.ruleEditor.unsavedBadge')}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{t('paths.ruleEditor.liveNote')}</p>
              {open ? <MatchPreview programme={programme} rules={previewRules} compact /> : null}
            </aside>
          </div>

          <SheetFooter className="flex-row justify-end gap-2 border-t bg-card px-6 py-4">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              {t('paths.common.cancel')}
            </Button>
            <Button type="submit" disabled={save.isPending || !form.pathId}>
              {save.isPending ? t('paths.common.saving') : t('paths.ruleEditor.save')}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}

function initial(rule: RuleRow | undefined, published: PathSummary[]): Form {
  if (rule)
    return {
      name: rule.name,
      summary: rule.summary,
      pathId: rule.pathId,
      priority: rule.priority,
      status: rule.status,
      conditions: rule.conditions as RuleGroup,
    }
  return {
    name: '',
    summary: '',
    pathId: published[0]?.id ?? '',
    priority: 30,
    status: 'draft',
    conditions: {
      op: 'AND',
      conditions: [{ field: 'organisationType', operator: 'eq', value: 'hotel_accommodation' }],
    },
  }
}
