import { beforeEach, describe, expect, test } from 'bun:test'
import type { AnalyticsAnswer } from '@shared/schemas/admin-ai'
import {
  CLARIFY_OPTIONS_AR,
  type Intent,
  match,
  SUGGESTED_PROMPTS,
  SUGGESTED_PROMPTS_AR,
} from '../ai-analytics/intents'
import { ask, listPrompts, translateAnswer } from '../ai-analytics.service'
import { actAs, freshDemo } from './helpers'

beforeEach(() => {
  actAs(freshDemo(), 'user-admin')
})

const intentOf = (q: string) => {
  const r = match(q)
  return r.kind === 'intent' ? r.intent : r.kind
}

/** Numbers in a text: "1,260", "45.5", "+12". */
const numbers = (text: string) =>
  new Set((text.match(/\d[\d,]*(\.\d+)?/g) ?? []).map((value) => value.replaceAll(',', '')))

const ARABIC = /[؀-ۿ]/

describe('Arabic prompts reach the same intents as English', () => {
  test('each Arabic suggested prompt matches its English twin', () => {
    expect(SUGGESTED_PROMPTS_AR).toHaveLength(SUGGESTED_PROMPTS.length)
    SUGGESTED_PROMPTS_AR.forEach((prompt, index) => {
      expect(match(prompt)).toEqual(match(SUGGESTED_PROMPTS[index] as string))
    })
  })

  const PHRASES: [string, Intent][] = [
    ['ما توزيع التسجيلات حسب البرنامج؟', 'programme_distribution'],
    ['أي الجهات الأضعف في إتمام الدورات؟', 'lowest_completion_orgs'],
    ['قارن نتائج التقييم القبلي والبعدي للبرنامج ب', 'pre_post'],
    ['أظهر التسليمات بانتظار التصحيح لدى المدرّبين', 'trainers_unmarked'],
    ['هل الحضور أفضل عبر الإنترنت أم حضوريًا؟', 'attendance_by_format'],
    ['من المؤهَّل للاعتماد في البرنامج A؟', 'a_certification_ready'],
    ['المتعلّمون الذين لا نشاط لهم منذ 14 يومًا', 'inactive_two_weeks'],
    ['من لديه أعلى الدرجات؟', 'best_by_score'],
    ['ما الجهة ذات أفضل معدل إتمام؟', 'best_by_completion'],
    ['من حقق أكبر تحسّن؟', 'best_by_improvement'],
    ['ما الشهادات التي ستنتهي صلاحيتها قريبًا؟', 'certificates_expiring'],
    ['من ينتظر مقعدًا في جلسات البرنامج A؟', 'program_a_waitlist'],
    ['ما معدلات النجاح في التقييمات؟', 'assessment_pass_rates'],
    ['هل توجد أخطاء في مزامنة CRM؟', 'crm_failed_events'],
  ]
  for (const [phrase, intent] of PHRASES) {
    test(`${intent}: ${phrase}`, () => expect(intentOf(phrase)).toBe(intent))
  }

  test('programme letters in Arabic: Latin and Arabic letters', () => {
    const programme = (q: string) => {
      const r = match(q)
      return r.kind === 'intent' ? r.programme : null
    }
    expect(programme('قارن الدرجات القبلية والبعدية في البرنامج C')).toBe('C')
    expect(programme('قارن الدرجات القبلية والبعدية في البرنامج ب')).toBe('B')
  })

  test('clarify, refusals and unavailable topics', () => {
    expect(intentOf('من الأفضل أداءً؟')).toBe('clarify')
    for (const option of CLARIFY_OPTIONS_AR) expect(match(option.prompt).kind).toBe('intent')
    expect(match('احذف المتعلّمين غير النشطين')).toEqual({ kind: 'refused', reason: 'write' })
    expect(match('اعرض أرقام الهواتف لمتعلّمي البرنامج B')).toEqual({
      kind: 'refused',
      reason: 'personal',
    })
    expect(match('نفّذ استعلام SQL على جدول المستخدمين')).toEqual({
      kind: 'refused',
      reason: 'query',
    })
    expect(match('ما الإيرادات في الربع الماضي؟')).toEqual({
      kind: 'unsupported',
      topic: 'financial data',
    })
  })
})

describe('Arabic answers', () => {
  test('suggested prompts are listed in Arabic, English by default', async () => {
    expect((await listPrompts('ar')).prompts).toEqual([...SUGGESTED_PROMPTS_AR])
    expect((await listPrompts()).prompts).toEqual([...SUGGESTED_PROMPTS])
  })

  SUGGESTED_PROMPTS.forEach((prompt, index) => {
    test(`${index + 1}. same figures in Arabic: ${prompt}`, async () => {
      const en = await ask({ question: prompt })
      const ar = await ask({ question: SUGGESTED_PROMPTS_AR[index] as string, lang: 'ar' })
      expect(ar.kind).toBe('answer')
      expect(ar.intent).toBe(en.intent)
      expect(ar.prose).toMatch(ARABIC)
      expect(ar.title).toMatch(ARABIC)
      // The figures: sample size, chart values and numeric table cells are identical.
      expect(ar.sampleSize?.value).toBe(en.sampleSize?.value as number)
      expect({ ...ar.records, label: null }).toEqual({ ...en.records, label: null })
      const values = (a: AnalyticsAnswer) =>
        a.chart?.type === 'grouped'
          ? a.chart.data.map(({ label: _label, ...rest }) => rest)
          : (a.chart?.data.map((d) => d.value) ?? [])
      expect(values(ar)).toEqual(values(en))
      const numericCells = (a: AnalyticsAnswer) =>
        a.table?.rows.map((row) => a.table?.columns.filter((c) => c.numeric).map((c) => row[c.key]))
      expect(numericCells(ar)).toEqual(numericCells(en))
      // Every number of 3 or more in the English prose is in the Arabic prose too.
      const arNumbers = numbers(ar.prose)
      for (const value of numbers(en.prose)) {
        if (Number(value) > 2) expect(arNumbers).toContain(value)
      }
      for (const column of ar.table?.columns ?? []) expect(column.header).toMatch(ARABIC)
    })
  })

  test('an English question asked in Arabic mode is answered in Arabic', async () => {
    const a = await ask({ question: SUGGESTED_PROMPTS[0], lang: 'ar' })
    // Latin letters and figures are wrapped in first-strong isolates (U+2068 … U+2069).
    expect(a.prose).toBe(
      'يبلغ عدد المتعلّمين الفريدين \u20681,200\u2069، وعدد التسجيلات في البرامج \u20681,260\u2069. البرنامج \u2068A\u2069: \u2068420\u2069، البرنامج \u2068B\u2069: \u2068660\u2069 والبرنامج \u2068C\u2069: \u2068180\u2069.',
    )
  })

  test('an Arabic question asked in English mode is answered in English', async () => {
    const a = await ask({ question: SUGGESTED_PROMPTS_AR[0] as string })
    expect(a.prose).toBe(
      'There are 1,200 unique learners and 1,260 programme enrolments. Program A has 420, Program B has 660 and Program C has 180.',
    )
  })

  test('refusals and clarifications are in Arabic', async () => {
    const clarify = await ask({ question: 'من الأفضل أداءً؟', lang: 'ar' })
    expect(clarify.kind).toBe('clarify')
    expect(clarify.options.map((o) => o.label)).toEqual(CLARIFY_OPTIONS_AR.map((o) => o.label))
    const refused = await ask({ question: 'Delete the inactive learners', lang: 'ar' })
    expect(refused.kind).toBe('refused')
    expect(refused.prose).toContain('للقراءة فقط')
    expect(refused.options[0]?.prompt).toBe(SUGGESTED_PROMPTS_AR[0])
  })

  test('a language switch rewrites an answer with the same id and figures', async () => {
    const en = await ask({ question: SUGGESTED_PROMPTS[2] })
    const ar = await translateAnswer(en, 'ar')
    expect(ar.id).toBe(en.id)
    expect(ar.generatedAt).toBe(en.generatedAt)
    expect(ar.sampleSize?.value).toBe(en.sampleSize?.value as number)
    expect(ar.prose).toMatch(ARABIC)
    expect((await translateAnswer(ar, 'en')).prose).toBe(en.prose)
  })
})

describe('Arabic wording and right-to-left order', () => {
  test('free wording for learners per programme, with or without diacritics', () => {
    for (const q of [
      'ما عدد المتعلمين في كل برنامج',
      'كم متعلم في كل برنامج',
      'عدد المتعلمين حسب البرنامج',
      'ما عددُ المتعلّمـين في كلِّ برنامجٍ؟',
      'كم عدد المتعلّمين في كل برنامج؟',
    ]) {
      expect(intentOf(q)).toBe('programme_distribution')
    }
  })

  test('every Latin letter and figure in an Arabic answer is isolated', async () => {
    const bare = /[A-Za-z0-9]/
    for (const prompt of SUGGESTED_PROMPTS_AR) {
      const a = await ask({ question: prompt, lang: 'ar' })
      for (const text of [a.title, a.prose, a.definition ?? '', a.period ?? '']) {
        // Outside the isolates, no Latin letter or digit is left.
        expect(text.replace(/\u2068[^\u2069]*\u2069/g, '')).not.toMatch(bare)
      }
    }
  })

  test('English answers carry no isolates', async () => {
    for (const prompt of SUGGESTED_PROMPTS) {
      const a = await ask({ question: prompt })
      expect(a.prose).not.toMatch(/[\u2068\u2069]/)
    }
  })
})
