import { profileCompleteInput } from '@shared/schemas'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, CircleAlert, Loader2, Save, Sparkles } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { DemoFillButton } from '@/components/DemoFillButton'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { errorText } from '@/features/learning/utils/errorText'
import { tr as seedText } from '@/i18n/localised'
import { ApiError } from '@/lib/api-error'
import { FieldGroupFrame } from '../components/FieldGroup'
import { OnboardingLayout } from '../components/OnboardingLayout'
import { WhyWeAskPanel } from '../components/WhyWeAskPanel'
import { WizardProgress } from '../components/WizardProgress'
import {
  organisationsQuery,
  ownProfileQuery,
  useCompleteProfile,
  useSaveDraft,
} from '../queries/profile.queries'
import { draftFromProfile, draftPayload, fullPayload, type ProfileDraft } from '../utils/draft'
import { sampleGoals, sampleLocale, sampleWork } from '../utils/sample-answers'
import { type FieldErrors, validateStep } from '../utils/validation'
import { StepGoals } from './StepGoals'
import { StepLocale } from './StepLocale'
import { StepWork } from './StepWork'
import { WIZARD_STEP_KEYS } from './steps'

type Step = 1 | 2 | 3

/**
 * Three-step profile wizard (brief §4): inline validation, optional markers, "why we ask",
 * and a resumable draft saved on every step. Routing afterwards: Program B welcome, or the
 * Program A dashboard for a visitor who came from the Program A call to action.
 */
export function ProfileWizard() {
  const { t, i18n } = useTranslation('learner')
  const reduce = useReducedMotion()
  // Steps slide in from the reading direction's end.
  const slide = i18n.dir() === 'rtl' ? -24 : 24
  const navigate = useNavigate()
  const { data: profile, isPending, isError, refetch } = useQuery(ownProfileQuery())
  const [draft, setDraft] = useState<ProfileDraft | null>(null)
  const [step, setStep] = useState<Step>(1)
  const [errors, setErrors] = useState<FieldErrors>({})
  const headingRef = useRef<HTMLHeadingElement>(null)
  const saveDraft = useSaveDraft()
  const complete = useCompleteProfile()
  const queryClient = useQueryClient()

  useEffect(() => {
    if (profile && !draft) {
      setDraft(draftFromProfile(profile))
      setStep(Math.min(3, Math.max(1, profile.wizardStep)) as Step)
    }
  }, [profile, draft])

  const set = (patch: Partial<ProfileDraft>) => {
    setDraft((current) => (current ? { ...current, ...patch } : current))
    // Clear the errors of the fields being edited: validation is inline, not nagging.
    setErrors((current) => {
      const next = { ...current }
      for (const key of Object.keys(patch)) delete next[key as keyof FieldErrors]
      if ('organisationId' in patch || 'organisationIsOther' in patch) delete next.organisation
      return next
    })
  }

  /** Presenter aid: fills the current step only. */
  async function fillSample() {
    if (step === 1) {
      const found = await queryClient.fetchQuery(organisationsQuery('', 'hotel_accommodation'))
      set(sampleWork(found.find((o) => !o.isPseudo && o.type === 'hotel_accommodation')))
    } else if (step === 2) set(sampleLocale(i18n.language))
    else set(sampleGoals())
  }

  function goTo(next: Step) {
    setStep(next)
    setErrors({})
    requestAnimationFrame(() => headingRef.current?.focus())
  }

  async function next() {
    if (!draft) return
    const found = validateStep(step, draft)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    try {
      await saveDraft.mutateAsync(draftPayload(draft, (step + 1) as Step))
      goTo((step + 1) as Step)
    } catch (error) {
      toast.error(
        error instanceof ApiError ? errorText(error.message) : t('profile.wizard.saveFailed'),
      )
    }
  }

  async function saveForLater() {
    if (!draft) return
    try {
      await saveDraft.mutateAsync(draftPayload(draft, step))
      toast.success(t('profile.wizard.draftSaved'))
      await navigate({ to: '/learner', search: { profile: 'later' } })
    } catch {
      toast.error(t('profile.wizard.draftFailed'))
    }
  }

  async function finish() {
    if (!draft) return
    // Revisit the first step with a problem, so every error is visible where it is fixed.
    for (const check of [1, 2, 3] as const) {
      const found = validateStep(check, draft)
      if (Object.keys(found).length > 0) {
        if (check !== step) goTo(check)
        setErrors(found)
        return
      }
    }
    const parsed = profileCompleteInput.safeParse(fullPayload(draft))
    if (!parsed.success) {
      toast.error(t('profile.wizard.finishAttention'))
      return
    }
    try {
      const result = await complete.mutateAsync(parsed.data)
      toast.success(t('profile.wizard.complete'))
      await navigate({ to: result.next === 'A' ? ('/learner' as never) : '/onboarding/welcome' })
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? errorText(error.message)
          : t('profile.wizard.profileSaveFailed'),
      )
    }
  }

  const stepKey = WIZARD_STEP_KEYS[step - 1] ?? 'work'
  const busy = saveDraft.isPending || complete.isPending

  if (isPending || (profile && !draft)) {
    return (
      <OnboardingLayout>
        <div className="grid gap-6">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-[420px] rounded-xl" />
        </div>
      </OnboardingLayout>
    )
  }
  if (isError || !draft || !profile) {
    return (
      <OnboardingLayout>
        <EmptyState
          variant="destructive"
          title={t('profile.wizard.loadFailedTitle')}
          description={t('profile.wizard.loadFailedDesc')}
          action={<Button onClick={() => refetch()}>{t('profile.common.tryAgain')}</Button>}
        />
      </OnboardingLayout>
    )
  }
  if (profile.status === 'complete') {
    return (
      <OnboardingLayout>
        <EmptyState
          variant="success"
          title={t('profile.wizard.completeTitle')}
          description={t('profile.wizard.completeDesc')}
          action={
            <Button asChild>
              <Link to="/onboarding/welcome">{t('profile.wizard.continue')}</Link>
            </Button>
          }
          secondaryAction={
            <Button asChild variant="outline">
              <Link to={'/learner/profile' as never}>{t('profile.wizard.editProfile')}</Link>
            </Button>
          }
        />
      </OnboardingLayout>
    )
  }

  return (
    <OnboardingLayout
      aside={<WhyWeAskPanel step={step} name={seedText(profile.fullName, i18n.language)} />}
    >
      <div className="grid gap-8">
        <div className="grid gap-5">
          <WizardProgress
            steps={WIZARD_STEP_KEYS.map((k) => t(`profile.steps.${k}.title`))}
            current={step}
          />
          <div className="grid gap-3">
            <p className="inline-flex items-center gap-3 font-medium text-sm text-teal">
              <span aria-hidden className="h-px w-8 bg-teal/60" />
              {t('profile.common.stepOf', { step, code: profile.learnerCode })}
            </p>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="font-display font-light text-4xl leading-[1.08] outline-none md:text-5xl"
            >
              {t(`profile.steps.${stepKey}.title`)}
            </h1>
            <p className="flex max-w-2xl items-start gap-3 rounded-xl border border-teal/15 bg-white/70 p-4 text-ink/80 text-sm leading-relaxed backdrop-blur-sm">
              <Sparkles aria-hidden className="mt-0.5 size-4 shrink-0 text-teal" />
              <span>
                <span className="font-medium text-ink">{t('profile.whyWeAsk')}</span>{' '}
                {t(`profile.steps.${stepKey}.why`)}
              </span>
            </p>
          </div>
        </div>

        <DemoFillButton onFill={fillSample} disabled={busy} className="-mb-4" />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={reduce ? false : { opacity: 0, x: slide }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: -slide }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <FieldGroupFrame.Provider value="card">
              {step === 1 ? <StepWork draft={draft} set={set} errors={errors} /> : null}
              {step === 2 ? <StepLocale draft={draft} set={set} errors={errors} /> : null}
              {step === 3 ? <StepGoals draft={draft} set={set} errors={errors} /> : null}
            </FieldGroupFrame.Provider>
          </motion.div>
        </AnimatePresence>

        {Object.keys(errors).length > 0 ? (
          <p
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-destructive text-sm"
          >
            <CircleAlert aria-hidden className="size-4 shrink-0" />
            {t('profile.wizard.needsAttention')}
          </p>
        ) : null}

        <div className="sticky bottom-3 z-10 flex items-center justify-between gap-2 rounded-full border border-teal-night/8 bg-white/90 p-2 shadow-[var(--qt-shadow-lg)] backdrop-blur-md sm:ps-3">
          {/* Narrow screens keep icons for the secondary actions; the label stays the accessible name. */}
          <Button
            variant="ghost"
            onClick={saveForLater}
            disabled={busy}
            className="max-sm:size-11 max-sm:px-0"
          >
            <Save aria-hidden />
            <span className="max-sm:sr-only">{t('profile.wizard.saveLater')}</span>
          </Button>
          <div className="flex min-w-0 flex-1 justify-end gap-2 sm:flex-none sm:gap-3">
            {step > 1 ? (
              <Button
                variant="outline"
                size="lg"
                onClick={() => goTo((step - 1) as Step)}
                disabled={busy}
                className="max-sm:size-12 max-sm:px-0"
              >
                <ArrowLeft aria-hidden className="rtl:-scale-x-100" />
                <span className="max-sm:sr-only">{t('profile.wizard.back')}</span>
              </Button>
            ) : null}
            {step < 3 ? (
              <Button size="lg" onClick={next} disabled={busy} className="flex-1 sm:flex-none">
                {saveDraft.isPending ? <Loader2 aria-hidden className="animate-spin" /> : null}
                {t('profile.wizard.continue')}
                <ArrowRight aria-hidden className="rtl:-scale-x-100" />
              </Button>
            ) : (
              <Button size="lg" onClick={finish} disabled={busy} className="flex-1 sm:flex-none">
                {complete.isPending ? <Loader2 aria-hidden className="animate-spin" /> : null}
                {t('profile.wizard.finish')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </OnboardingLayout>
  )
}
