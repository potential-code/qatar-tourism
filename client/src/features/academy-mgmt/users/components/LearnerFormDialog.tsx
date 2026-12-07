import type { ExperienceBand, JobFunction, ProgrammeCode, Seniority } from '@shared/constants'
import {
  EXPERIENCE_LABELS,
  JOB_FUNCTION_LABELS,
  PROGRAMME_LABELS,
  SENIORITY_LABELS,
} from '@shared/schemas/admin-labels'
import { useQuery } from '@tanstack/react-query'
import type { TFunction } from 'i18next'
import { MailCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { DemoFillButton } from '@/components/DemoFillButton'
import { SimulatedTag } from '@/components/layout/SimulatedTag'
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
import { Switch } from '@/components/ui/switch'
import { tr } from '@/i18n/localised'
import { ApiError } from '@/lib/api-error'
import { Field } from '../../hub/components/Field'
import { OptionSelect, optionsOf } from '../../hub/components/OptionSelect'
import { useCreateLearner, userOptionsQuery, useUpdateLearner } from '../queries/users.queries'
import { sampleLearner } from '../utils/sample-answers'
import { userLabel } from '../utils/status'

export type LearnerFormValues = {
  name: string
  email: string
  organisationId: string | null
  jobTitle: string
  jobFunction: JobFunction | null
  seniority: Seniority | null
  experience: ExperienceBand | null
}

const EMPTY: LearnerFormValues = {
  name: '',
  email: '',
  organisationId: null,
  jobTitle: '',
  jobFunction: null,
  seniority: null,
  experience: null,
}

function validate(values: LearnerFormValues, creating: boolean, t: TFunction<'mgmt'>) {
  const errors: Partial<Record<keyof LearnerFormValues, string>> = {}
  if (values.name.trim().length < 2) errors.name = t('users.form.nameRequired')
  if (creating) {
    if (!/^[^\s@]+@[^\s@]+$/.test(values.email.trim())) errors.email = t('users.form.emailInvalid')
    else if (!values.email.trim().toLowerCase().endsWith('@example.com'))
      errors.email = t('users.form.emailExample')
  }
  return errors
}

/** Enum options with labels in the active language (English values are the shared labels). */
const labelled = (
  group: 'jobFunction' | 'seniority' | 'experience' | 'programme',
  labels: Record<string, string>,
) => optionsOf(labels).map((o) => ({ ...o, label: userLabel(group, o.value, o.label) }))

/** Add or edit a fictional learner (brief §14 User management). */
export function LearnerFormDialog({
  open,
  onOpenChange,
  userId,
  initial,
  onCreated,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Present when editing. */
  userId?: string
  initial?: Partial<LearnerFormValues>
  onCreated?: (userId: string) => void
}) {
  const { t, i18n } = useTranslation('mgmt')
  const lang = i18n.language
  const creating = !userId
  const options = useQuery({ ...userOptionsQuery(), enabled: open })
  const create = useCreateLearner()
  const update = useUpdateLearner(userId ?? '')
  const [values, setValues] = useState<LearnerFormValues>(EMPTY)
  const [invite, setInvite] = useState(true)
  const [programme, setProgramme] = useState<ProgrammeCode | null>('B')
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setValues({ ...EMPTY, ...initial })
      setInvite(true)
      setProgramme('B')
      setSubmitted(false)
      setServerError(null)
    }
  }, [open, initial])

  const errors = validate(values, creating, t)
  const set = <K extends keyof LearnerFormValues>(key: K, value: LearnerFormValues[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }))
  const pending = create.isPending || update.isPending

  async function submit() {
    setSubmitted(true)
    setServerError(null)
    if (Object.keys(errors).length) return
    const profile = {
      name: values.name.trim(),
      organisationId: values.organisationId,
      jobTitle: values.jobTitle.trim() || null,
      jobFunction: values.jobFunction,
      seniority: values.seniority,
      experience: values.experience,
    }
    try {
      if (creating) {
        const result = await create.mutateAsync({
          ...profile,
          email: values.email.trim(),
          invite,
          programme,
        })
        toast.success(t('users.form.added', { name: profile.name, code: result.learnerCode }), {
          description: invite ? t('users.detail.demoEmailBody') : t('users.form.noInvite'),
        })
        onOpenChange(false)
        onCreated?.(result.userId)
      } else {
        await update.mutateAsync(profile)
        toast.success(t('users.form.updated'), {
          description: t('users.form.updatedBody'),
        })
        onOpenChange(false)
      }
    } catch (error) {
      setServerError(
        error instanceof ApiError ? tr(error.message, lang) : t('users.form.saveFailed'),
      )
    }
  }

  const err = (key: keyof LearnerFormValues) => (submitted ? (errors[key] ?? null) : null)
  const orgOptions = (options.data?.organisations ?? []).map((o) => ({
    value: o.id,
    label: tr(o.name, lang),
  }))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal">
            {creating ? t('users.form.addTitle') : t('users.form.editTitle')}
          </DialogTitle>
          <DialogDescription>{t('users.form.description')}</DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-5"
          onSubmit={(event) => {
            event.preventDefault()
            void submit()
          }}
          noValidate
        >
          {creating ? (
            <DemoFillButton
              disabled={pending || options.isPending}
              onFill={() => {
                setValues(sampleLearner(options.data?.organisations ?? []))
                setProgramme('B')
                setInvite(true)
                setServerError(null)
              }}
            />
          ) : null}
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="lf-name" label={t('users.form.fullName')} error={err('name')}>
              <Input
                id="lf-name"
                value={values.name}
                onChange={(e) => set('name', e.target.value)}
                aria-invalid={Boolean(err('name'))}
              />
            </Field>
            <Field
              id="lf-email"
              label={t('users.form.email')}
              hint={t('users.form.emailHint')}
              error={err('email')}
            >
              <Input
                id="lf-email"
                type="email"
                value={values.email}
                disabled={!creating}
                onChange={(e) => set('email', e.target.value)}
                aria-invalid={Boolean(err('email'))}
              />
            </Field>
            <Field id="lf-org" label={t('users.form.organisation')}>
              <OptionSelect
                id="lf-org"
                value={values.organisationId}
                onChange={(v) => set('organisationId', v)}
                options={orgOptions}
                placeholder={
                  options.isPending ? t('users.form.loadingOrgs') : t('users.form.selectOrg')
                }
                allowNone
                noneLabel={t('users.form.notSpecified')}
              />
            </Field>
            <Field id="lf-title" label={t('users.form.jobTitle')}>
              <Input
                id="lf-title"
                value={values.jobTitle}
                onChange={(e) => set('jobTitle', e.target.value)}
              />
            </Field>
            <Field id="lf-function" label={t('users.form.jobFunction')}>
              <OptionSelect
                id="lf-function"
                value={values.jobFunction}
                onChange={(v) => set('jobFunction', v as JobFunction | null)}
                options={labelled('jobFunction', JOB_FUNCTION_LABELS)}
                allowNone
                noneLabel={t('users.form.notSpecified')}
              />
            </Field>
            <Field id="lf-seniority" label={t('users.form.seniority')}>
              <OptionSelect
                id="lf-seniority"
                value={values.seniority}
                onChange={(v) => set('seniority', v as Seniority | null)}
                options={labelled('seniority', SENIORITY_LABELS)}
                allowNone
                noneLabel={t('users.form.notSpecified')}
              />
            </Field>
            <Field id="lf-experience" label={t('users.form.experience')}>
              <OptionSelect
                id="lf-experience"
                value={values.experience}
                onChange={(v) => set('experience', v as ExperienceBand | null)}
                options={labelled('experience', EXPERIENCE_LABELS)}
                allowNone
                noneLabel={t('users.form.notSpecified')}
              />
            </Field>
            {creating ? (
              <Field
                id="lf-programme"
                label={t('users.form.firstEnrolment')}
                hint={t('users.form.firstEnrolmentHint')}
              >
                <OptionSelect
                  id="lf-programme"
                  value={programme}
                  onChange={(v) => setProgramme(v as ProgrammeCode | null)}
                  options={labelled('programme', PROGRAMME_LABELS)}
                  allowNone
                  noneLabel={t('users.form.doNotEnrol')}
                />
              </Field>
            ) : null}
          </div>
          {creating ? (
            <div className="flex items-start justify-between gap-4 rounded-xl border bg-teal-mist/50 p-4">
              <div className="flex gap-3">
                <MailCheck aria-hidden className="mt-0.5 size-5 text-teal" />
                <div className="grid gap-1">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-ink">
                    {t('users.form.invite')} <SimulatedTag label={t('users.form.inviteTag')} />
                  </p>
                  <p className="text-xs text-muted-foreground">{t('users.form.inviteBody')}</p>
                </div>
              </div>
              <Switch
                checked={invite}
                onCheckedChange={setInvite}
                aria-label={t('users.form.invite')}
              />
            </div>
          ) : null}
          {serverError ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2 text-sm text-destructive"
            >
              {serverError}
            </p>
          ) : null}
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={pending}
            >
              {t('actions.cancel', { ns: 'common' })}
            </Button>
            <Button type="submit" disabled={pending}>
              {pending
                ? t('users.form.saving')
                : creating
                  ? t('users.form.add')
                  : t('users.form.save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
