import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { AlertTriangle, MapPin, MonitorPlay } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { DemoFillButton } from '@/components/DemoFillButton'
import { SimulatedTag } from '@/components/layout/SimulatedTag'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import type { SessionInfo } from '@/features/sessions/types'
import { useAppForm } from '@/hooks/useAppForm'
import { tr } from '@/i18n/localised'
import { ApiError } from '@/lib/api-error'
import { learnerLocal, qatarToIso } from '@/lib/format/qatar-time'
import { cn } from '@/lib/utils'
import {
  trainerSessionsQuery,
  useCreateSession,
  useUpdateSession,
} from '../../queries/trainer.queries'
import type { FormOptions } from '../../types'
import { findFreeSlot, sampleSession } from '../../utils/sample-answers'
import { FormSection } from './FormSection'
import { type SessionFormValues, toFormValues, toPayload, validateSession } from './form-values'
import { SelectField } from './SelectField'

/**
 * Create or edit a session with every field brief §10 requires. Validation uses the API's own
 * schema, so the form and the server agree; conflicts and permission answers come back from
 * the server and are shown at the top.
 */
export function SessionForm({ options, session }: { options: FormOptions; session?: SessionInfo }) {
  const navigate = useNavigate()
  const create = useCreateSession()
  const update = useUpdateSession(session?.id ?? '')
  const [serverError, setServerError] = useState<string | null>(null)
  const [publishOnSave, setPublishOnSave] = useState(false)
  const editing = Boolean(session)
  const isTrainer = options.trainers.length === 1
  const { t, i18n } = useTranslation('trainer')
  const lang = i18n.language

  const form = useAppForm({
    defaultValues: toFormValues(options, session),
    validators: {
      onSubmit: ({ value }) => {
        const fields = validateSession(value)
        return fields ? { fields } : undefined
      },
    },
    onSubmit: async ({ value }) => {
      setServerError(null)
      try {
        const payload = toPayload(value)
        if (session) {
          await update.mutateAsync(payload)
          toast.success(t('form.toast.updated'))
          await navigate({ to: '/trainer/sessions/$sessionId', params: { sessionId: session.id } })
        } else {
          const created = await create.mutateAsync({ session: payload, publish: publishOnSave })
          toast.success(
            publishOnSave
              ? t('form.toast.published', { code: created.code })
              : t('form.toast.draft', { code: created.code }),
          )
          await navigate({ to: '/trainer/sessions/$sessionId', params: { sessionId: created.id } })
        }
      } catch (err) {
        setServerError(err instanceof ApiError ? tr(err.message, lang) : t('form.toast.saveFailed'))
      }
    },
  })

  const programmeCode = (id: string) => options.programmes.find((p) => p.id === id)?.code
  const queryClient = useQueryClient()

  /** Presenter aid (new sessions only): a free slot for the chosen trainer and sample text. */
  async function fillSample() {
    const current = form.state.values
    const listed = await queryClient.fetchQuery(trainerSessionsQuery())
    const slot = findFreeSlot(listed.items, current.trainerId, listed.now)
    const sample = sampleSession(current, programmeCode(current.programmeId), slot)
    for (const key of Object.keys(sample) as (keyof SessionFormValues)[]) {
      form.setFieldValue(key, sample[key])
    }
    setServerError(null)
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        void form.handleSubmit()
      }}
      className="flex flex-col gap-6"
    >
      {editing ? null : <DemoFillButton onFill={fillSample} />}
      {serverError ? (
        <p
          role="alert"
          className="flex gap-2 rounded-xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" /> {serverError}
        </p>
      ) : null}

      <FormSection title={t('form.session.title')} description={t('form.session.description')}>
        <div className="sm:col-span-2">
          <form.AppField name="title">
            {(f) => <f.TextField label={t('form.session.titleField')} />}
          </form.AppField>
        </div>
        <form.AppField name="programmeId">
          {() => (
            <SelectField
              label={t('form.session.programme')}
              options={options.programmes.map((p) => ({
                value: p.id,
                label: t('form.session.programmeOption', {
                  code: p.code,
                  title: tr(p.title, lang),
                }),
              }))}
              disabled={editing && isTrainer}
              description={
                editing && isTrainer
                  ? t('form.session.programmeLocked')
                  : t('form.session.programmeApproved')
              }
            />
          )}
        </form.AppField>
        <form.AppField name="trainerId">
          {() => (
            <SelectField
              label={t('form.session.trainer')}
              options={options.trainers.map((trainer) => ({
                value: trainer.id,
                label: `${trainer.code} ${tr(trainer.name, lang)}`,
              }))}
              disabled={isTrainer}
            />
          )}
        </form.AppField>
        <form.Subscribe selector={(s) => programmeCode(s.values.programmeId)}>
          {(code) =>
            code === 'A' ? (
              <>
                <form.AppField name="level">
                  {(f) => <f.TextField label={t('form.session.level')} />}
                </form.AppField>
                <form.AppField name="stage">
                  {(f) => <f.TextField label={t('form.session.stage')} />}
                </form.AppField>
                <div className="sm:col-span-2">
                  <form.AppField name="prerequisite">
                    {() => (
                      <SelectField
                        label={t('form.session.prerequisite')}
                        options={options.prerequisites.map((o) => ({
                          ...o,
                          label: tr(o.label, lang),
                        }))}
                        description={t('form.session.prerequisiteNote')}
                      />
                    )}
                  </form.AppField>
                </div>
              </>
            ) : (
              <p className="rounded-lg bg-sand px-3 py-2 text-sm text-ink-soft sm:col-span-2">
                {t('form.session.optionalNote', { code })}
              </p>
            )
          }
        </form.Subscribe>
        <div className="sm:col-span-2">
          <form.AppField name="description">
            {(f) => <f.TextareaField label={t('form.session.descriptionField')} rows={3} />}
          </form.AppField>
        </div>
      </FormSection>

      <FormSection title={t('form.time.title')} description={t('form.time.description')}>
        <form.AppField name="date">
          {(f) => <f.TextField label={t('form.time.date')} type="date" />}
        </form.AppField>
        <div className="grid gap-2">
          <Label htmlFor="tz">{t('form.time.timezone')}</Label>
          <input
            id="tz"
            readOnly
            value="Asia/Qatar (UTC+3)"
            className="h-10 w-full min-w-0 rounded-lg border bg-sand px-3 text-sm text-ink-soft"
          />
        </div>
        <form.AppField name="startTime">
          {(f) => <f.TextField label={t('form.time.startTime')} type="time" />}
        </form.AppField>
        <form.AppField name="endTime">
          {(f) => <f.TextField label={t('form.time.endTime')} type="time" />}
        </form.AppField>
        <form.Subscribe
          selector={(s) =>
            s.values.date && s.values.startTime
              ? learnerLocal(qatarToIso(s.values.date, s.values.startTime))
              : null
          }
        >
          {(local) =>
            local ? (
              <p className="text-sm text-muted-foreground sm:col-span-2">
                {t('form.time.learnerLocal', { local })}
              </p>
            ) : null
          }
        </form.Subscribe>
        <form.AppField name="capacity">
          {(f) => <f.TextField label={t('form.time.capacity')} type="number" />}
        </form.AppField>
        <div className="grid grid-cols-[1fr_8rem] gap-2">
          <form.AppField name="deadlineDate">
            {(f) => <f.TextField label={t('form.time.deadline')} type="date" />}
          </form.AppField>
          <form.AppField name="deadlineTime">
            {(f) => <f.TextField label={t('form.time.deadlineTime')} type="time" />}
          </form.AppField>
        </div>
      </FormSection>

      <FormSection title={t('form.place.title')} description={t('form.place.description')}>
        <form.Field name="format">
          {(field) => (
            <RadioGroup
              value={field.state.value}
              onValueChange={(v) => field.handleChange(v as SessionFormValues['format'])}
              className="grid grid-cols-2 gap-3 sm:col-span-2"
              aria-label={t('form.place.format')}
            >
              {(['in_person', 'online'] as const).map((value) => {
                const Icon = value === 'online' ? MonitorPlay : MapPin
                return (
                  <label
                    key={value}
                    htmlFor={`format-${value}`}
                    className={cn(
                      'flex cursor-pointer items-center gap-3 rounded-xl border bg-card p-4 transition-colors has-[:checked]:border-teal has-[:checked]:bg-teal-mist/60',
                    )}
                  >
                    <RadioGroupItem id={`format-${value}`} value={value} />
                    <Icon aria-hidden className="size-5 text-teal" />
                    <span className="text-sm font-medium">{t(`labels.format.${value}`)}</span>
                  </label>
                )
              })}
            </RadioGroup>
          )}
        </form.Field>
        <form.Subscribe selector={(s) => s.values.format}>
          {(format) =>
            format === 'in_person' ? (
              <>
                <form.AppField name="venue">
                  {(f) => <f.TextField label={t('form.place.venue')} />}
                </form.AppField>
                <form.AppField name="room">
                  {(f) => <f.TextField label={t('form.place.room')} />}
                </form.AppField>
                <div className="sm:col-span-2">
                  <form.AppField name="accessNote">
                    {(f) => <f.TextareaField label={t('form.place.accessNote')} rows={2} />}
                  </form.AppField>
                </div>
              </>
            ) : (
              <>
                <div className="grid gap-2 sm:col-span-2">
                  <form.AppField name="meetingRef">
                    {(f) => (
                      <f.TextField
                        label={t('form.place.meetingRef')}
                        placeholder="DEMO-ROOM-T01-4"
                      />
                    )}
                  </form.AppField>
                  <SimulatedTag label={t('form.place.simulated')} className="w-fit" />
                </div>
                <div className="sm:col-span-2">
                  <form.AppField name="joinInstructions">
                    {(f) => <f.TextareaField label={t('form.place.joinInstructions')} rows={2} />}
                  </form.AppField>
                </div>
              </>
            )
          }
        </form.Subscribe>
      </FormSection>

      <FormSection title={t('form.policy.title')}>
        <div className="sm:col-span-2">
          <form.AppField name="cancellationPolicy">
            {(f) => <f.TextareaField label={t('form.policy.cancellationPolicy')} rows={2} />}
          </form.AppField>
        </div>
        <div className="sm:col-span-2">
          <form.AppField name="materials">
            {(f) => (
              <f.TextareaField
                label={t('form.policy.materials')}
                rows={3}
                placeholder={t('form.policy.materialsPlaceholder')}
              />
            )}
          </form.AppField>
        </div>
      </FormSection>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap justify-end gap-2 border-t bg-sand/90 px-4 py-3 backdrop-blur-md md:mx-0 md:rounded-xl md:border">
        <Button type="button" variant="ghost" onClick={() => window.history.back()}>
          {t('form.footer.discard')}
        </Button>
        {editing ? (
          <form.AppForm>
            <form.SubmitButton>{t('form.footer.saveChanges')}</form.SubmitButton>
          </form.AppForm>
        ) : (
          <>
            <Button type="submit" variant="outline" onClick={() => setPublishOnSave(false)}>
              {t('form.footer.saveDraft')}
            </Button>
            <Button type="submit" onClick={() => setPublishOnSave(true)}>
              {t('form.footer.publish')}
            </Button>
          </>
        )}
      </div>
    </form>
  )
}
