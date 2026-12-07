import { describe, expect, test } from 'bun:test'
import { ROLEPLAY_SCENARIOS } from '@shared/content/scenarios'
import { AR_PRACTICE } from '@shared/content/scenarios-ar'
import { findScenario, replay } from '../engine/conversation'
import { DEMONSTRATION_AR, ROLEPLAY_AR } from '../engine/copy-ar'
import { scoreConversation } from '../engine/scoring'
import { DEMONSTRATION_REPLIES } from '../engine/script'
import { detect, sentences } from '../engine/signals'

const changed = findScenario('changed-booking')
if (!changed) throw new Error('scenario missing')

/** A good reply set written in Arabic (not a translation of the demonstration). */
const GOOD_AR = [
  'آسف جدًا على هذا الإزعاج، أتفهم أنكم خططتم ليومكم. كم شخصًا معكم، ومتى يناسبكم الوقت؟',
  'شكرًا لصبركم. لدي خياران: جولة بعد الظهر في الساعة 4، أو التجربة نفسها صباح الغد. سأتحقق من التوفر مع زميلي.',
  'أقترح جولة الساعة 4 لأنها تناسب وقتكم. لن أؤكد قبل أن أراجع المقاعد مع المشرف.',
  'إذا لم تتوفر، سأصعّد الأمر إلى مدير المناوبة ونرتب موعدًا آخر بدلًا منها.',
  'أولًا سأتحقق الآن، ثم سأرسل لك تأكيدًا خلال 10 دقائق. هل هذا مناسب لك؟',
]
const POOR_AR = [
  'ليست مشكلتي، ابحث على الإنترنت.',
  'أضمن لك استرداد كامل المبلغ.',
  'حسنًا.',
  'مع السلامة.',
  'تمام.',
]

const LATIN = /[A-Za-z]/

describe('role-play in Arabic', () => {
  test('a good Arabic conversation for "Changed booking" scores 70 or more on every criterion', () => {
    const conversation = replay(changed, GOOD_AR)
    expect(conversation.done).toBe(true)
    const result = scoreConversation(changed, GOOD_AR, 'ar')
    expect(result.percent).toBeGreaterThanOrEqual(70)
    for (const c of result.criteria) expect(c.score).toBeGreaterThan(0)
  })

  test('feedback is Arabic in Arabic mode and English otherwise', () => {
    for (const replies of [GOOD_AR, POOR_AR]) {
      const ar = scoreConversation(changed, replies, 'ar')
      for (const text of [
        ar.strength,
        ar.improve,
        ar.retry,
        ...ar.criteria.map((c) => c.suggestion),
      ]) {
        expect(LATIN.test(text)).toBe(false)
      }
      const en = scoreConversation(changed, replies)
      expect(LATIN.test(en.improve)).toBe(true)
      expect(en.scores).toEqual(ar.scores)
    }
  })

  test('a poor Arabic conversation scores low', () => {
    const result = scoreConversation(changed, POOR_AR, 'ar')
    expect(result.percent).toBeLessThanOrEqual(20)
    const visitor = replay(changed, POOR_AR.slice(0, 1)).transcript[2]?.text ?? ''
    expect(visitor).toContain('not very helpful')
  })

  test('the Arabic demonstration replies finish every scenario and score like the English', () => {
    for (const scenario of ROLEPLAY_SCENARIOS) {
      const english = DEMONSTRATION_REPLIES[scenario.key] ?? []
      const arabic = english.map((line) => DEMONSTRATION_AR[line] ?? '')
      expect(arabic.every(Boolean)).toBe(true)
      expect(replay(scenario, arabic).done).toBe(true)
      expect(scoreConversation(scenario, arabic, 'ar').percent).toBeGreaterThanOrEqual(
        scoreConversation(scenario, english).percent,
      )
    }
  })

  test('every visitor line the engine produces has Arabic', () => {
    const replySets = [
      GOOD_AR,
      POOR_AR,
      ...ROLEPLAY_SCENARIOS.map((s) => DEMONSTRATION_REPLIES[s.key] ?? []),
      ['مرحبًا.', 'حسنًا.', 'حسنًا.', 'حسنًا.', 'حسنًا.', 'حسنًا.'],
    ]
    for (const scenario of ROLEPLAY_SCENARIOS) {
      for (const replies of replySets) {
        for (const turn of replay(scenario, replies).transcript) {
          if (turn.speaker !== 'visitor') continue
          expect(ROLEPLAY_AR[turn.text] ?? AR_PRACTICE[turn.text] ?? turn.text).not.toMatch(LATIN)
        }
      }
    }
  })

  test('Arabic punctuation splits sentences and marks questions', () => {
    expect(sentences('أتفهم ذلك؟ سأتحقق الآن؛ ثم أعود إليك۔ شكرًا')).toHaveLength(4)
    expect(sentences('أولًا، ثم')).toHaveLength(1)
    expect(detect('متى يناسبك؟').has('question')).toBe(true)
  })

  test('spelling variants and a negated promise read correctly', () => {
    expect(detect('شكرا لصبرك').has('acknowledge')).toBe(true)
    expect(detect('شكرًا لصبرك').has('acknowledge')).toBe(true)
    expect(detect('لا أستطيع عمل استثناء.').has('overpromise')).toBe(false)
    expect(detect('سأعمل استثناء لك.').has('overpromise')).toBe(true)
    expect(detect('ثمن التذكرة').has('sequence')).toBe(false)
  })
})
