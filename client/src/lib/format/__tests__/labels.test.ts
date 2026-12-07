import { afterEach, describe, expect, test } from 'bun:test'
import { humanise, plural, qDate } from '@/features/academy-mgmt/hub/utils/format'
import { setAppLanguage } from '@/i18n'
import { compactNumber, delta } from '@/lib/analytics/format'
import { codeLabel, countNoun, countWithNoun } from '../labels'
import { activeLocale } from '../qatar-time'

afterEach(async () => {
  await setAppLanguage('en')
})

describe('English output is unchanged', () => {
  test('codes, counts and placeholders read as before', () => {
    expect(codeLabel('in_progress')).toBe('In progress')
    expect(codeLabel('zz_unmapped_code')).toBe('Zz unmapped code')
    expect(codeLabel(null)).toBe('Not set')
    expect(humanise('not_started')).toBe('Not started')
    expect(plural(1, 'record')).toBe('1 record')
    expect(plural(1284, 'record')).toBe('1,284 records')
    expect(countNoun(3, 'records')).toBe('records')
    expect(qDate(null)).toBe('Not recorded')
    expect(delta(0, 0).label).toBe('No change')
    expect(compactNumber(1284)).toBe('1,284')
    expect(activeLocale()).toBe('en-GB')
  })
})

describe('Arabic', () => {
  test('status codes come from common:status; unknown codes stay readable', async () => {
    await setAppLanguage('ar')
    expect(codeLabel('in_progress')).toBe('قيد التقدّم')
    expect(codeLabel('approved')).toBe('تمت الموافقة')
    expect(codeLabel(undefined)).toBe('غير محدد')
    expect(codeLabel('zz_unmapped_code')).toBe('Zz unmapped code')
    expect(qDate(null)).toBe('غير مسجّل')
  })

  test('counted nouns take the Arabic plural form, with Latin digits', async () => {
    await setAppLanguage('ar')
    expect(countNoun(2, 'records')).toBe('سجلان')
    expect(countNoun(3, 'records')).toBe('سجلات')
    expect(countWithNoun(11, 'records')).toBe('11 سجلًا')
    expect(countWithNoun(1284, 'accounts')).toBe('1,284 حسابًا')
    expect(compactNumber(1284)).toBe('1,284')
    expect(activeLocale()).toBe('ar-QA-u-nu-latn')
  })
})
