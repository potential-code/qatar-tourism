import type { ProgrammeCode } from '@shared/constants'

/**
 * Deterministic intent matching for the Demo analytics assistant (brief §13; DECISIONS.md
 * "Scripted AI"). No model, no free-form query execution: a question maps to one governed
 * answer builder or to a clarification, refusal or "unsupported" reply.
 */
export type Intent =
  | 'programme_distribution'
  | 'lowest_completion_orgs'
  | 'pre_post'
  | 'trainers_unmarked'
  | 'attendance_by_format'
  | 'a_certification_ready'
  | 'inactive_two_weeks'
  | 'best_by_score'
  | 'best_by_completion'
  | 'best_by_improvement'
  | 'certificates_expiring'
  | 'program_a_waitlist'
  | 'assessment_pass_rates'
  | 'crm_failed_events'

export type Match =
  | { kind: 'intent'; intent: Intent; programme: ProgrammeCode | null }
  | { kind: 'clarify' }
  | { kind: 'refused'; reason: 'write' | 'personal' | 'query' }
  | { kind: 'unsupported'; topic: string | null }

/** The seven prompts from the brief, then the four added for the 29 Oct update (SPEC §9). */
export const SUGGESTED_PROMPTS = [
  'How many learners are in each programme?',
  'Which organisations have the lowest completion rate?',
  'Compare pre and post scores for Program B.',
  'Which trainers have unmarked assignments?',
  'Show attendance by delivery format.',
  'How many Program A learners are ready for certification?',
  'Which learners have been inactive for two weeks?',
  'Which learners have certificates expiring in the next 30 days?',
  'How many learners are waiting for Program A sessions?',
  'Show assessment pass rates by programme and language',
  'Which CRM events failed?',
] as const

/**
 * The same eleven prompts in Arabic, in the same order, shown when Arabic is chosen. Each one
 * matches the same intent as its English twin (unit test `ai-analytics-arabic.test.ts`).
 */
export const SUGGESTED_PROMPTS_AR = [
  'كم عدد المتعلّمين في كل برنامج؟',
  'ما الجهات التي لديها أدنى معدل إكمال؟',
  'قارن بين الدرجات القبلية والبعدية في البرنامج B.',
  'أي المدرّبين لديهم مهام غير مصحّحة؟',
  'اعرض الحضور حسب صيغة التقديم.',
  'كم عدد متعلّمي البرنامج A الجاهزين للاعتماد؟',
  'أي المتعلّمين غير نشطين منذ أسبوعين؟',
  'أي المتعلّمين لديهم شهادات تنتهي صلاحيتها خلال الثلاثين يومًا القادمة؟',
  'كم عدد المتعلّمين في انتظار جلسات البرنامج A؟',
  'اعرض نسب النجاح في التقييم حسب البرنامج واللغة',
  'ما أحداث CRM التي فشلت؟',
] as const

/** The suggested prompts in the language (English unless `lang` is `ar`). */
export const suggestedPrompts = (lang?: string): readonly string[] =>
  lang === 'ar' ? SUGGESTED_PROMPTS_AR : SUGGESTED_PROMPTS

export const CLARIFY_OPTIONS = [
  { label: 'Assessment score', prompt: 'Who has the best assessment scores?' },
  { label: 'Completion', prompt: 'Which organisations have the best completion rate?' },
  { label: 'Improvement', prompt: 'Who improved the most between pre and post?' },
] as const

export const CLARIFY_OPTIONS_AR = [
  { label: 'درجة التقييم', prompt: 'من لديه أفضل درجات التقييم؟' },
  { label: 'الإكمال', prompt: 'ما الجهات التي لديها أعلى معدل إكمال؟' },
  { label: 'التحسّن', prompt: 'من تحسّن أكثر بين التقييم القبلي والبعدي؟' },
] as const

export function normalise(question: string): string {
  return question
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9%\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Arabic-aware normalisation for the Arabic triggers: lower-case Latin, no diacritics or tatweel,
 * one form for alef (أ إ آ ٱ → ا), taa marbuta (ة → ه), alef maqsura (ى → ي) and hamza seats
 * (ؤ → و, ئ → ي), Arabic punctuation as spaces. The patterns below are written in this form.
 */
export function normaliseArabic(question: string): string {
  return question
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[^\p{L}\p{N}%\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const ARABIC_LETTER = /[\u0600-\u06FF]/
const AR_PROGRAMME: Record<string, ProgrammeCode> = { ا: 'A', ب: 'B', ج: 'C' }

/** "Program B", "programme a", "prog. c", "البرنامج B", "البرنامج ب" → the code. */
export function programmeIn(text: string, arabic = ''): ProgrammeCode | null {
  const match = /\bprog(?:ram|ramme)?s? ([abc])\b/.exec(text)
  if (match) return match[1]?.toUpperCase() as ProgrammeCode
  const latin = /برنامج\s*([abc])(?![a-z])/.exec(arabic)
  if (latin) return latin[1]?.toUpperCase() as ProgrammeCode
  const letter = /برنامج\s+([ابج])(?=\s|$)/.exec(arabic)
  return letter ? (AR_PROGRAMME[letter[1] as string] ?? null) : null
}

const has = (text: string, ...patterns: RegExp[]) => patterns.some((p) => p.test(text))

/**
 * Arabic triggers, tested on `normaliseArabic(question)` only when the question contains Arabic
 * letters, so English questions match exactly as before. Arabic words carry prefixes (ال، و، ب،
 * ل) and suffixes, so these are substring patterns, not \b-bounded words.
 */
const AR = {
  query: [/\bsql\b/, /قاعده البيانات/, /استعلام.*(جدول|sql)/],
  personal: [
    /البريد الالكتروني/,
    /الايميل/,
    /رقم الهاتف|ارقام الهواتف|الهاتف|الجوال/,
    /رقم الهويه|الهويه الوطنيه|جواز السفر|\bqid\b/,
    /تاريخ الميلاد|كلمه المرور|كلمات المرور|العنوان السكني/,
  ],
  write: [
    /^(من فضلك |رجاء )?(احذف|امسح|ازل|عدل|اصدر|الغ|ارسل|ضع علامه|اوقف|اعد تعيين|اعد جدوله|سجل)\s/,
    /(هل يمكنك|هل تستطيع|من فضلك|رجاء) (حذف|ازاله|تحديث|تغيير|تعديل|تسجيل|اعاده تعيين|اصدار|الغاء|ارسال|وضع علامه|تعيين|ايقاف|اعاده جدوله)/,
  ],
  unavailable: [
    [/ايراد|التكلفه|التكاليف|السعر|الاسعار|الميزانيه|الانفاق|الرواتب|راتب/, 'financial data'],
    [/الرضا|استبيان|استطلاع|انطباع|\bnps\b/, 'learner satisfaction surveys'],
    [
      /الاشغال|الاقامات الفندقيه|عدد الزوار|اعداد الزوار|الوافدين|القادمين/,
      'tourism operations data',
    ],
    [/الطقس|توقع|التنبو|الشهر القادم|العام القادم|السنه القادمه|الربع القادم/, 'forecasts'],
  ] as [RegExp, string][],
  crm: /crm/,
  crmProblem: /فشل|فاشل|خطا|اخطاء|عالق|تعارض|مشكل/,
  certificate: /شهاد|اعتماد/,
  expiry: /تنتهي|انتهاء|صلاحي/,
  waitlist: /انتظار|ينتظر|منتظر/,
  awaitingReview: /بانتظار (التصحيح|المراجعه)/,
  passRate: /(نسب|معدل)\S* النجاح/,
  improvement: /تحسن|تقدم|تطور|زياده|مكاسب/,
  most: /اكثر|اكبر|افضل|اعلي/,
  compare: /قارن|مقارنه/,
  best: /افضل|اعلي|اقوي/,
  scoreWord: /درج|نتايج|نتيجه|علامات|تقييم/,
  completion: /اكمال|اتمام|انجاز|اكمل/,
  lowest: /اقل|ادني|اضعف|اسوا/,
  clarify: [/الافضل|افضل اداء|الاعلي اداء|المتصدر|المتميز|الاكثر تميزا/],
  prePost: [/قبلي.*بعدي/, /(قارن|مقارنه).*(درج|نتايج)/, /التحسن في التعلم/],
  trainer: /مدرب/,
  unmarked: /غير مصحح|غير المصحح|لم تصحح|بانتظار التصحيح|التصحيح|تصحيح|متاخر|معلق/,
  unmarkedAlone: [/غير مصحح|غير المصحح|بانتظار التصحيح/],
  attendance: /حضور/,
  format: /صيغ|نمط|طريقه|اسلوب|الانترنت|حضوري|افتراضي|وجاهي|التقديم/,
  ready: /جاهز|موهل|مستحق|اهليه|قريب/,
  inactive: [
    /غير نشط|غير النشط|غير ناشط|غير الناشط|خامل|منقطع/,
    /لا نشاط|بدون نشاط|لا يوجد نشاط|دون نشاط|لم يسجل/,
    /اسبوعين|14 يوم/,
  ],
  howMany: /كم|عدد|توزيع|تقسيم|تفصيل/,
  people: /متعلم|تسجيل|التسجيلات|مستخدم/,
  split: [/(توزيع|تقسيم|تفصيل).*برنامج/, /في كل برنامج|حسب البرنامج|لكل برنامج/],
}

/** Topics the dataset does not hold, named so the reply can say exactly what is unavailable. */
const UNAVAILABLE: [RegExp, string][] = [
  [/\b(revenue|cost|price|budget|spend|salary|salaries|pay)\b/, 'financial data'],
  [/\b(nps|satisfaction|survey|sentiment|rating|review stars)\b/, 'learner satisfaction surveys'],
  [
    /\b(occupancy|bookings? revenue|hotel stays?|visitor numbers|arrivals)\b/,
    'tourism operations data',
  ],
  [/\b(weather|forecast|predict|next (month|year|quarter))\b/, 'forecasts'],
]

export function match(question: string): Match {
  const q = normalise(question)
  // Arabic triggers run only on a question with Arabic letters; '' matches no Arabic pattern.
  const a = ARABIC_LETTER.test(question) ? normaliseArabic(question) : ''
  const ar = (...patterns: RegExp[]) => a !== '' && has(a, ...patterns)
  const programme = programmeIn(q, a)

  // Read-only and governed: refuse writes, personal fields and raw queries before anything else.
  if (
    has(
      q,
      /\b(select|insert|update|delete|drop|truncate)\b.*\b(from|into|table|where)\b/,
      /\bsql\b/,
      /\bdatabase query\b/,
    ) ||
    ar(...AR.query)
  )
    return { kind: 'refused', reason: 'query' }
  if (
    has(
      q,
      /\b(email address(es)?|emails|e mail|phone|mobile|telephone|qid|passport|national id|identity number|home address|date of birth|password)\b/,
    ) ||
    ar(...AR.personal)
  )
    return { kind: 'refused', reason: 'personal' }
  if (
    has(
      q,
      /^(please )?(delete|remove|update|change|edit|enrol|enroll|reset|issue|revoke|send|email|mark|assign|suspend|cancel|reschedule)\b/,
      /\b(can you|could you|please) (delete|remove|update|change|edit|enrol|enroll|reset|issue|revoke|send|mark|assign|suspend|cancel|reschedule)\b/,
    ) ||
    ar(...AR.write)
  )
    return { kind: 'refused', reason: 'write' }

  for (const [pattern, topic] of UNAVAILABLE) {
    if (pattern.test(q)) return { kind: 'unsupported', topic }
  }
  for (const [pattern, topic] of AR.unavailable) {
    if (ar(pattern)) return { kind: 'unsupported', topic }
  }

  const intent = (value: Intent): Match => ({ kind: 'intent', intent: value, programme })

  // 29 Oct questions first: "how many learners are waiting" must not read as a headcount.
  if (
    has(q, /\bcrm\b.*\b(fail\w*|errors?|stuck|conflicts?|problems?)\b/, /\bfailed\b.*\bcrm\b/) ||
    (ar(AR.crm) && ar(AR.crmProblem))
  )
    return intent('crm_failed_events')
  if (
    has(q, /\bcertif\w*\b.*\bexpir\w*/, /\bexpir\w*\b.*\bcertif\w*/) ||
    (ar(AR.certificate) && ar(AR.expiry))
  )
    return intent('certificates_expiring')
  if (has(q, /\bwait\w*\b/) || (ar(AR.waitlist) && !ar(AR.awaitingReview)))
    return intent('program_a_waitlist')
  if (has(q, /\bpass\w*\s+rates?\b/, /\bpass rate\b/, /\brate of passing\b/) || ar(AR.passRate))
    return intent('assessment_pass_rates')

  if (
    has(q, /\b(improv\w*|gain\w*|progress\w* most)\b/) &&
    has(q, /\b(most|best|top|biggest|largest|highest|who)\b/) &&
    !has(q, /\bcompare\b/)
  )
    return intent('best_by_improvement')
  if (ar(AR.improvement) && ar(AR.most) && !ar(AR.compare)) return intent('best_by_improvement')
  if (
    has(
      q,
      /\b(best|top|highest|strongest)\b.*\b(score|scores|scored|assessment|result|results|marks?)\b/,
      /\b(score|scores|scored)\b.*\b(best|top|highest)\b/,
    ) ||
    (ar(AR.best) && ar(AR.scoreWord))
  )
    return intent('best_by_score')
  if (
    has(
      q,
      /\b(best|top|highest|strongest)\b.*\bcomplet\w*/,
      /\bcomplet\w*\b.*\b(best|top|highest)\b/,
    ) ||
    (ar(AR.best) && ar(AR.completion))
  )
    return intent('best_by_completion')
  if (
    has(
      q,
      /\b(who|which \w+)\b.*\b(doing best|best|top performers?|performing best|leading|strongest|star)\b/,
      /\bdoing (the )?best\b/,
      /\btop performers?\b/,
    ) ||
    ar(...AR.clarify)
  )
    return { kind: 'clarify' }

  if (
    has(
      q,
      /\b(lowest|worst|least|poorest|bottom|weakest)\b.*\bcomplet\w*/,
      /\bcomplet\w*\b.*\b(lowest|worst|poorest|lagging)\b/,
    ) ||
    (ar(AR.lowest) && ar(AR.completion))
  )
    return intent('lowest_completion_orgs')
  if (
    has(
      q,
      /\b(pre|baseline|before)\b.*\b(post|after)\b/,
      /\bpre post\b/,
      /\b(compare|comparison)\b.*\bscores?\b/,
      /\blearning improvement\b/,
    ) ||
    ar(...AR.prePost)
  )
    return intent('pre_post')
  if (
    has(
      q,
      /\btrainers?\b.*\b(unmarked|marking|backlog|pending|outstanding|not (yet )?marked|to mark|awaiting)\b/,
      /\b(unmarked|marking backlog)\b/,
    ) ||
    (ar(AR.trainer) && ar(AR.unmarked)) ||
    ar(...AR.unmarkedAlone)
  )
    return intent('trainers_unmarked')
  if (
    has(
      q,
      /\battend\w*\b.*\b(format|delivery|online|in person|virtual|face to face)\b/,
      /\b(format|delivery|online|in person)\b.*\battend\w*/,
    ) ||
    (ar(AR.attendance) && ar(AR.format))
  )
    return intent('attendance_by_format')
  if (
    has(
      q,
      /\b(ready|eligible|eligibility|close)\b.*\bcertif\w*/,
      /\bcertif\w*\b.*\b(ready|eligible|readiness)\b/,
    ) ||
    (ar(AR.ready) && ar(AR.certificate))
  )
    return intent('a_certification_ready')
  if (
    has(
      q,
      /\binactive\b/,
      /\bnot (been )?active\b/,
      /\b(two|2) weeks\b/,
      /\b14 days\b/,
      /\bno (recent )?activity\b/,
      /\bdisengaged\b/,
    ) ||
    ar(...AR.inactive)
  )
    return intent('inactive_two_weeks')
  if (
    has(
      q,
      /\b(how many|number of|count|split|distribution|breakdown)\b.*\b(learners?|enrolments?|enrollments?|users?)\b/,
      /\blearners? (in|per|by) (each )?prog/,
      /\benrolments? (by|per) prog/,
      /\b(split|distribution|breakdown|mix)\b.*\bprog/,
      /\bprog\w* (split|distribution|breakdown|mix)\b/,
    ) ||
    (ar(AR.howMany) && ar(AR.people)) ||
    ar(...AR.split)
  )
    return intent('programme_distribution')

  return { kind: 'unsupported', topic: null }
}
