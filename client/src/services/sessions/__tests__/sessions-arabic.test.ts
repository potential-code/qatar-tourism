import { describe, expect, test } from 'bun:test'
import { tr } from '@/i18n/localised'

/** Session service messages stay English in the service and show in Arabic at render. */
describe('session service messages in Arabic', () => {
  test('fixed errors translate and English is unchanged', () => {
    const english = 'This session has bookings. Use Reschedule so every learner is notified.'
    expect(tr(english, 'en')).toBe(english)
    expect(tr(english, 'ar')).toBe('لهذه الجلسة حجوزات. استخدم إعادة الجدولة ليُبلَّغ كل متعلّم.')
    expect(tr('Required for online sessions', 'ar')).toBe('مطلوب للجلسات عبر الإنترنت')
  })

  test('the overlap message keeps session codes and translates the template', () => {
    const out = tr('The new time overlaps Alpha (SES-T01-1), Beta (SES-T01-2).', 'ar')
    expect(out.startsWith('الموعد الجديد يتعارض مع ')).toBe(true)
    expect(out).toContain('(SES-T01-1)، ')
    expect(out).toContain('(SES-T01-2).')
    expect(out).not.toContain('overlaps')
  })

  test('the capacity message keeps its number', () => {
    expect(tr('Capacity cannot be below the 7 confirmed learners already booked.', 'ar')).toContain(
      '7',
    )
  })
})
