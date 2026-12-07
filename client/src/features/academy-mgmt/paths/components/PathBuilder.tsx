import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { PROGRAMME_LABELS } from '@shared/schemas/admin-labels'
import { useQuery } from '@tanstack/react-query'
import { FilePenLine, ListChecks, Plus, Rocket, Save, Star, Undo2 } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { type ReactNode, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { DemoBadge } from '@/components/layout/DemoBadge'
import { PageHeader } from '@/components/layout/PageHeader'
import { easeOut } from '@/components/motion'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { tr } from '@/i18n/localised'
import { useLocale } from '@/lib/format/useLocale'
import {
  catalogueQuery,
  pathDetailQuery,
  useDiscardDraft,
  useSaveDraft,
  useSetDefaultPath,
  useStartDraft,
} from '../queries/paths.queries'
import type { DraftItem } from '../types'
import { completionRule, diffItems, toDraft, toInput } from '../utils/draft'
import { AddItemDialog } from './AddItemDialog'
import { LearnerPreview } from './LearnerPreview'
import { PublishDialog } from './PublishDialog'
import { SortableItemRow } from './SortableItemRow'
import { VersionHistory } from './VersionHistory'

/**
 * The learning path builder (brief §14): ordered items with drag-and-drop, required versus
 * optional, gates, a live learner preview and versioned publishing.
 */
export function PathBuilder({ pathId }: { pathId: string }) {
  const { t, i18n } = useTranslation('integrations')
  const lang = i18n.language
  const locale = useLocale()
  const programmeLabel = (code: keyof typeof PROGRAMME_LABELS) =>
    lang === 'ar' ? t('paths.common.programmeLabel', { code }) : PROGRAMME_LABELS[code]
  const reduce = useReducedMotion()
  const detail = useQuery(pathDetailQuery(pathId))
  const catalogue = useQuery(catalogueQuery())
  const startDraft = useStartDraft(pathId)
  const saveDraft = useSaveDraft(pathId)
  const discard = useDiscardDraft(pathId)
  const setDefault = useSetDefaultPath()

  const versions = detail.data?.versions ?? []
  const draft = versions.find((v) => v.status === 'draft') ?? null
  const current = versions.find((v) => v.isCurrent) ?? null
  const base = draft ?? current
  const editable = Boolean(draft)

  const [items, setItems] = useState<DraftItem[]>([])
  const [expanded, setExpanded] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [discarding, setDiscarding] = useState(false)

  // Re-seed local state whenever the version being shown (or its saved content) changes.
  const baseKey = base ? `${base.id}:${base.updatedAt}:${base.items.length}` : 'none'
  // biome-ignore lint/correctness/useExhaustiveDependencies: keyed on the saved version
  useEffect(() => {
    if (base) setItems(toDraft(base.items))
  }, [baseKey])

  const dirty = useMemo(
    () =>
      Boolean(base) &&
      JSON.stringify(toInput(items)) !== JSON.stringify(toInput(toDraft(base?.items ?? []))),
    [items, base],
  )
  const changes = useMemo(() => (current ? diffItems(current.items, items) : []), [current, items])
  const changedTitles = new Set(changes.map((c) => c.title))
  const stages = [...new Set(items.map((i) => i.stage))]
  const maxLevel = Math.max(1, ...items.map((i) => i.level))

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    setItems((list) => {
      const from = list.findIndex((i) => i.key === active.id)
      const to = list.findIndex((i) => i.key === over.id)
      return arrayMove(list, from, to)
    })
  }

  const save = () =>
    saveDraft.mutate(
      { items: toInput(items) },
      {
        onSuccess: () => toast.success(t('paths.builder.saved', { version: draft?.version })),
        onError: (error) => toast.error(tr(error.message, lang)),
      },
    )

  if (detail.isLoading)
    return (
      <div className="grid gap-6">
        <Skeleton className="h-24" />
        <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-6">
          <Skeleton className="h-[600px]" />
          <Skeleton className="h-[600px]" />
        </div>
      </div>
    )
  if (detail.isError || !detail.data)
    return (
      <EmptyState
        variant="destructive"
        title={t('paths.builder.loadError')}
        description={
          detail.error ? tr(detail.error.message, lang) : t('paths.builder.unknownError')
        }
        action={<Button onClick={() => detail.refetch()}>{t('paths.common.retry')}</Button>}
      />
    )

  const { path } = detail.data
  const enrolled = versions.reduce((s, v) => s + v.enrolments.total, 0)
  const completedAll = versions.reduce((s, v) => s + v.enrolments.completed, 0)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={tr(path.name, lang)}
        description={tr(path.description, lang)}
        breadcrumbs={[
          { label: t('paths.common.academyManagement'), to: '/admin/manage' },
          { label: t('paths.overview.title'), to: '/admin/manage/paths' },
          { label: tr(path.name, lang) },
        ]}
        actions={
          <>
            <DemoBadge compact />
            {!path.isDefault && current ? (
              <Button
                variant="outline"
                disabled={setDefault.isPending}
                onClick={() =>
                  setDefault.mutate(pathId, {
                    onSuccess: () =>
                      toast.success(
                        t('paths.builder.madeDefault', {
                          name: tr(path.name, lang),
                          programme: programmeLabel(path.programme),
                        }),
                      ),
                    onError: (e) => toast.error(tr(e.message, lang)),
                  })
                }
              >
                <Star aria-hidden /> {t('paths.builder.makeDefault')}
              </Button>
            ) : null}
            {editable ? (
              <>
                {current ? (
                  <Button variant="ghost" onClick={() => setDiscarding(true)}>
                    <Undo2 aria-hidden /> {t('paths.builder.discardDraft')}
                  </Button>
                ) : null}
                <Button variant="outline" onClick={save} disabled={!dirty || saveDraft.isPending}>
                  <Save aria-hidden />{' '}
                  {saveDraft.isPending ? t('paths.common.saving') : t('paths.builder.saveDraft')}
                </Button>
                <Button onClick={() => setPublishing(true)} disabled={dirty || items.length === 0}>
                  <Rocket aria-hidden /> {t('paths.builder.publishV', { version: draft?.version })}
                </Button>
              </>
            ) : (
              <Button
                onClick={() =>
                  startDraft.mutate(undefined, {
                    onSuccess: (d) =>
                      toast.success(t('paths.builder.draftStarted', { version: d.version })),
                    onError: (e) => toast.error(tr(e.message, lang)),
                  })
                }
                disabled={startDraft.isPending}
              >
                <FilePenLine aria-hidden /> {t('paths.builder.editAsDraft')}
              </Button>
            )}
          </>
        }
      />

      <dl className="grid grid-cols-5 divide-x rounded-xl rtl:divide-x-reverse border bg-card shadow-xs">
        {(
          [
            [t('paths.builder.statProgramme'), programmeLabel(path.programme)],
            [
              t('paths.common.published'),
              current
                ? t('paths.common.versionN', { version: current.version })
                : t('paths.builder.notYet'),
            ],
            [
              t('paths.common.draft'),
              draft
                ? dirty
                  ? t('paths.builder.draftUnsaved', { version: draft.version })
                  : t('paths.common.versionN', { version: draft.version })
                : t('paths.builder.none'),
            ],
            [t('paths.common.enrolments'), enrolled.toLocaleString(locale)],
            [t('paths.common.completed'), completedAll.toLocaleString(locale)],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="grid gap-1 px-5 py-4">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="font-display text-xl text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section
          aria-labelledby="builder-title"
          className="grid gap-4 rounded-xl border bg-card p-5 shadow-xs"
        >
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="grid gap-1">
              <h2
                id="builder-title"
                className="flex items-center gap-2 font-display text-xl text-ink"
              >
                {editable
                  ? t('paths.builder.draftVersion', { version: draft?.version })
                  : t('paths.builder.publishedVersion', { version: current?.version })}
                {editable ? (
                  <Badge
                    variant="outline"
                    className="border-maroon/30 bg-maroon-mist font-sans text-maroon-deep"
                  >
                    {dirty ? t('paths.builder.unsavedChanges') : t('paths.builder.editing')}
                  </Badge>
                ) : (
                  <Badge variant="outline" className="font-sans">
                    {t('paths.builder.readOnly')}
                  </Badge>
                )}
              </h2>
              <p className="text-sm text-muted-foreground">
                {editable ? t('paths.builder.editableHint') : t('paths.builder.readOnlyHint')}
              </p>
            </div>
            {editable ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setAdding(true)}
                disabled={!catalogue.data}
              >
                <Plus aria-hidden /> {t('paths.common.addItem')}
              </Button>
            ) : null}
          </header>

          <AnimatePresence>
            {editable && changes.length > 0 ? (
              <motion.p
                initial={reduce ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={reduce ? undefined : { opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: easeOut }}
                className="rounded-lg bg-maroon-mist/70 px-3 py-2 text-xs text-maroon-deep"
              >
                {t('paths.builder.changes', {
                  count: changes.length,
                  version: current?.version,
                  list: changes
                    .slice(0, 3)
                    .map((c) =>
                      t('paths.builder.changeItem', {
                        title: tr(c.title, lang),
                        type: t(`paths.changeTypes.${c.type}`),
                      }),
                    )
                    .join(lang === 'ar' ? '، ' : ', '),
                  more:
                    changes.length > 3
                      ? t('paths.builder.more', { count: changes.length - 3 })
                      : '',
                })}
              </motion.p>
            ) : null}
          </AnimatePresence>

          {items.length === 0 ? (
            <EmptyState
              icon={ListChecks}
              title={t('paths.builder.emptyTitle')}
              description={t('paths.builder.emptyDescription')}
              action={
                editable ? (
                  <Button onClick={() => setAdding(true)}>{t('paths.common.addItem')}</Button>
                ) : undefined
              }
            />
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext
                items={items.map((i) => i.key)}
                strategy={verticalListSortingStrategy}
              >
                <ol className="grid gap-2">
                  {items.map((item, index) => {
                    const prev = items[index - 1]
                    const header = !prev || prev.stage !== item.stage || prev.level !== item.level
                    return (
                      <SortableFragment
                        key={item.key}
                        header={header}
                        level={item.level}
                        stage={item.stage}
                      >
                        <SortableItemRow
                          item={item}
                          index={index}
                          editable={editable}
                          expanded={expanded === item.key}
                          onToggle={() => setExpanded((k) => (k === item.key ? null : item.key))}
                          onChange={(next) =>
                            setItems((list) => list.map((i) => (i.key === item.key ? next : i)))
                          }
                          onRemove={() =>
                            setItems((list) => list.filter((i) => i.key !== item.key))
                          }
                          courses={catalogue.data ?? []}
                          stages={stages}
                          maxLevel={maxLevel}
                          highlight={editable && changedTitles.has(item.title)}
                        />
                      </SortableFragment>
                    )
                  })}
                </ol>
              </SortableContext>
            </DndContext>
          )}

          <footer className="grid gap-1 rounded-lg border bg-sand/60 px-4 py-3">
            <p className="text-xs font-medium text-ink">{t('paths.builder.completionRule')}</p>
            <p className="text-sm text-ink/80">{completionRule(items)}</p>
          </footer>
        </section>

        <aside className="rounded-xl border bg-card p-5 shadow-xs xl:sticky xl:top-20">
          <Tabs defaultValue="preview">
            <TabsList className="mb-3 w-full rounded-full">
              <TabsTrigger value="preview" className="flex-1 rounded-full">
                {t('paths.builder.learnerPreview')}
              </TabsTrigger>
              <TabsTrigger value="versions" className="flex-1 rounded-full">
                {t('paths.builder.versionsTab', { count: versions.length })}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="preview">
              <LearnerPreview
                pathId={pathId}
                versionId={base?.id}
                items={items}
                label={
                  editable
                    ? `${t('paths.builder.previewDraft', { version: draft?.version })}${dirty ? t('paths.builder.withUnsaved') : ''}`
                    : t('paths.builder.publishedVersion', { version: current?.version })
                }
              />
            </TabsContent>
            <TabsContent value="versions">
              <VersionHistory versions={versions} />
            </TabsContent>
          </Tabs>
        </aside>
      </div>

      {catalogue.data ? (
        <AddItemDialog
          open={adding}
          onOpenChange={setAdding}
          onAdd={(item) => {
            setItems((list) => [...list, item])
            setExpanded(item.key)
          }}
          courses={catalogue.data}
          lastStage={items.at(-1)?.stage ?? 'Stage 1'}
          lastLevel={items.at(-1)?.level ?? 1}
        />
      ) : null}
      {draft ? (
        <PublishDialog
          open={publishing}
          onOpenChange={setPublishing}
          pathId={pathId}
          draft={draft}
          versions={versions}
          changes={changes}
        />
      ) : null}
      <ConfirmDialog
        open={discarding}
        onOpenChange={setDiscarding}
        title={t('paths.builder.discardTitle', { version: draft?.version })}
        description={t('paths.builder.discardDescription')}
        confirmLabel={t('paths.builder.discardDraft')}
        pending={discard.isPending}
        onConfirm={() =>
          discard.mutate(undefined, {
            onSuccess: () => {
              toast.success(t('paths.builder.discarded'))
              setDiscarding(false)
            },
            onError: (e) => toast.error(tr(e.message, lang)),
          })
        }
      />
    </div>
  )
}

/** A stage heading above the first item of each level and stage. */
function SortableFragment({
  header,
  level,
  stage,
  children,
}: {
  header: boolean
  level: number
  stage: string
  children: ReactNode
}) {
  const { t, i18n } = useTranslation('integrations')
  return (
    <>
      {header ? (
        <li aria-hidden className="flex items-center gap-3 pt-3 first:pt-0">
          <span className="text-[11px] font-semibold tracking-wide text-teal-deep">
            {t('paths.common.levelStage', { level, stage: tr(stage, i18n.language) })}
          </span>
          <span className="h-px flex-1 bg-teal/15" />
        </li>
      ) : null}
      {children}
    </>
  )
}
