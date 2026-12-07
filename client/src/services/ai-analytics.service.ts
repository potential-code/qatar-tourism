import { isolateLatin } from '@shared/content/ar/bidi'
import { type AnalyticsAnswer, askInput } from '@shared/schemas/admin-ai'
import { build } from './ai-analytics/answers'
import {
  CLARIFY_OPTIONS,
  CLARIFY_OPTIONS_AR,
  match,
  suggestedPrompts,
} from './ai-analytics/intents'
import { type AnswerLang, answerLang, writer } from './ai-analytics/lang'
import { loadFacts } from './analytics/facts'
import { delay, newId, nowIso, parseInput, referenceDate, requireRole } from './api'

/**
 * The Demo analytics assistant (brief §13), formerly /api/ai-analytics. Admin only and
 * read-only: a question maps to one governed answer builder or to a clarification, refusal or
 * "unsupported" reply. Nothing here writes.
 */

const ASSISTANT = 'Demo analytics assistant' as const

const REFUSALS = {
  write:
    'I am a read-only assistant, so I cannot change, enrol, send, mark or delete anything. Changes are made in Academy Management, where every action is audited.',
  personal:
    'I cannot show email addresses, phone numbers or identity data. My answers use learner IDs and permitted display names only.',
  query:
    'I do not run database queries. I answer from the governed Academy metrics only, so every figure matches the Dashboard and Reports.',
} as const

const REFUSALS_AR: Record<keyof typeof REFUSALS, string> = {
  write:
    'أنا مساعد للقراءة فقط، فلا يمكنني تغيير أي شيء أو تسجيل أي متعلّم أو إرسال أي شيء أو رصد الدرجات أو حذف أي شيء. تُجرى التغييرات في إدارة الأكاديمية، حيث يُدقَّق كل إجراء.',
  personal:
    'لا يمكنني عرض عناوين البريد الإلكتروني أو أرقام الهواتف أو بيانات الهوية. تستخدم إجاباتي معرّفات المتعلّمين وأسماء العرض المسموح بها فقط.',
  query:
    'لا أنفّذ استعلامات على قاعدة البيانات. أجيب من مقاييس الأكاديمية المعتمدة فقط، لذا يطابق كل رقم لوحة المعلومات والتقارير.',
}

/** The unavailable topics `match` names, in Arabic. */
const TOPICS_AR: Record<string, string> = {
  'financial data': 'بيانات مالية',
  'learner satisfaction surveys': 'استبيانات رضا المتعلّمين',
  'tourism operations data': 'بيانات العمليات السياحية',
  forecasts: 'توقعات',
}

const SUPPORTED_TOPICS_AR =
  'يمكنني الإجابة عن أسئلة حول التسجيلات حسب البرنامج، والإكمال حسب الجهة، والتحسّن بين التقييمين القبلي والبعدي، وتصحيح المدرّبين، والحضور حسب الصيغة، وجاهزية الاعتماد في البرنامج A، والمتعلّمين غير النشطين، والشهادات التي تنتهي صلاحيتها قريبًا، وقائمة انتظار البرنامج A، ونسب النجاح في التقييم حسب البرنامج واللغة، وأحداث CRM الفاشلة.'

const SUPPORTED_TOPICS =
  'I can answer questions about enrolments by programme, completion by organisation, pre and post improvement, trainer marking, attendance by format, Program A certification readiness, inactive learners, certificates expiring soon, the Program A waitlist, assessment pass rates by programme and language, and failed CRM events.'

function blank(question: string): Omit<AnalyticsAnswer, 'kind' | 'title' | 'prose'> {
  return {
    id: newId(),
    question,
    intent: null,
    chart: null,
    table: null,
    filters: [],
    definition: null,
    period: null,
    sampleSize: null,
    generatedAt: nowIso(),
    records: null,
    options: [],
    assistant: ASSISTANT,
  }
}

const suggestions = (lang: AnswerLang) =>
  suggestedPrompts(lang)
    .slice(0, 4)
    .map((prompt) => ({ label: prompt, prompt }))

/** The reply to one question, written in `lang` (generated prose, so the language is explicit). */
function answer(question: string, lang: AnswerLang): AnalyticsAnswer {
  const reply = compose(question, lang)
  return lang === 'ar' ? isolateAnswer(reply) : reply
}

/**
 * Arabic sentences carry Latin letters and figures ("البرنامج A: 420"). Each is wrapped in a
 * Unicode isolate so the right-to-left order holds; English answers are never touched.
 */
function isolateAnswer(reply: AnalyticsAnswer): AnalyticsAnswer {
  const text = (value: string | null) => (value == null ? value : isolateLatin(value))
  return {
    ...reply,
    title: isolateLatin(reply.title),
    prose: isolateLatin(reply.prose),
    definition: text(reply.definition),
    period: text(reply.period),
  }
}

function compose(question: string, lang: AnswerLang): AnalyticsAnswer {
  const result = match(question)
  const base = blank(question)
  const x = writer(lang)

  if (result.kind === 'clarify') {
    return {
      ...base,
      kind: 'clarify',
      title: x.t('Which measure of "best"?'),
      prose: x.ar
        ? 'هل تقصد أفضل درجة في التقييم، أم أعلى معدل إكمال، أم أكبر تحسّن بين التقييمين القبلي والبعدي؟ لكل منها تعريف مختلف، لذا لن أختار أحدها نيابةً عنك.'
        : 'Do you mean the best assessment score, the highest completion rate or the largest improvement between pre and post? Each uses a different definition, so I will not pick one for you.',
      options: (x.ar ? CLARIFY_OPTIONS_AR : CLARIFY_OPTIONS).map((option) => ({ ...option })),
    }
  }
  if (result.kind === 'refused') {
    return {
      ...base,
      kind: 'refused',
      title: x.t('Not something I can do'),
      prose: (x.ar ? REFUSALS_AR : REFUSALS)[result.reason],
      options: suggestions(lang),
    }
  }
  if (result.kind === 'unsupported') {
    return {
      ...base,
      kind: 'unsupported',
      title: x.t('Not available in this dataset'),
      prose: x.ar
        ? `${result.topic ? `لا تتضمن مجموعة البيانات التجريبية ${TOPICS_AR[result.topic] ?? result.topic}، لذا لا يمكنني الإجابة عن ذلك دون اختلاق أرقام. ` : 'لم أتمكّن من مطابقة هذا السؤال مع مقياس معتمد، ولن أخمّن. '}${SUPPORTED_TOPICS_AR}`
        : `${result.topic ? `The demo dataset holds no ${result.topic}, so I cannot answer that without inventing figures. ` : 'I could not match that question to a governed metric, and I will not guess. '}${SUPPORTED_TOPICS}`,
      options: suggestions(lang),
    }
  }

  const facts = loadFacts()
  const built = build(result.intent, result.programme, facts, referenceDate(), lang)
  return {
    ...base,
    ...built,
    kind: 'answer',
    intent: result.intent,
    generatedAt: facts.asOf.toISOString(),
  }
}

/**
 * Answers one question from the governed metrics, in `lang` (English unless `ar`). English and
 * Arabic questions are both understood in either language.
 */
export async function ask(input: { question: string; lang?: string }): Promise<AnalyticsAnswer> {
  await delay(400)
  requireRole('admin')
  const { question } = parseInput(askInput, { question: input.question })
  return answer(question, answerLang(input.lang))
}

/**
 * The same answer rewritten in another language after a language switch: same question, id and
 * generation time, figures recomputed from the same records. Nothing is stored.
 */
export async function translateAnswer(
  previous: AnalyticsAnswer,
  lang: string | undefined,
): Promise<AnalyticsAnswer> {
  requireRole('admin')
  const next = answer(previous.question, answerLang(lang))
  return { ...next, id: previous.id, generatedAt: previous.generatedAt }
}

/** The suggested prompts: the seven from the brief and the four added for the 29 Oct update. */
export async function listPrompts(lang?: string) {
  await delay()
  requireRole('admin')
  return { prompts: [...suggestedPrompts(lang)], assistant: ASSISTANT }
}
