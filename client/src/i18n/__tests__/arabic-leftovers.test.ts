import { afterEach, describe, expect, test } from 'bun:test'
import { arabicCount, CPD_UNIT_WORDS, isolateLatin } from '@shared/content/ar/bidi'
import { setAppLanguage } from '@/i18n'
import { listSep, qatarDateTime, qatarRange } from '@/lib/format/qatar-time'
import { shownValue, storedValue, tr } from '../localised'

const FSI = '⁨'
const PDI = '⁩'
const LATIN = /[A-Za-z]/

afterEach(async () => {
  await setAppLanguage('en')
})

describe('enrolment path reasons', () => {
  const PATH = 'B Hotel guest services'

  test('the rule match and every suffix the services append translate in full', () => {
    const base = `Rule match (priority 20): ${PATH}`
    for (const suffix of [
      '',
      '; profile completed before the learner started',
      '; accepted by the learner after a profile update',
      '; overridden by an administrator',
    ]) {
      const ar = tr(`${base}${suffix}`, 'ar')
      expect(ar).toStartWith('مطابقة القاعدة (الأولوية 20): ')
      expect(ar).not.toContain('Rule match')
      expect(ar.replace(/[A-Z]\b/g, '')).not.toMatch(/[a-z]/)
    }
    expect(tr(`${base}; profile completed before the learner started`, 'ar')).toEndWith(
      '؛ اكتمل الملف الشخصي قبل أن يبدأ المتعلّم',
    )
  })

  test('any priority and the default-path forms', () => {
    expect(tr(`Rule match (priority 7): ${PATH}`, 'ar')).toContain('(الأولوية 7)')
    expect(tr(`Default path (profile incomplete): ${PATH}`, 'ar')).toStartWith(
      'المسار الافتراضي (الملف الشخصي غير مكتمل): ',
    )
    expect(tr(`Default path: ${PATH}; overridden by an administrator`, 'ar')).toEndWith(
      '؛ مع تجاوز من المسؤول',
    )
  })

  test('English is unchanged', () => {
    const reason = `Rule match (priority 20): ${PATH}; profile completed before the learner started`
    expect(tr(reason, 'en')).toBe(reason)
  })
})

describe('external certificate notes', () => {
  const TITLE = 'Guest Service Excellence (illustrative external course)'

  test('"<title>, N hours claimed" with Arabic number agreement and isolated figures', () => {
    expect(tr(`${TITLE}, 1 hour claimed`, 'ar')).toBe(
      'التميّز في خدمة الضيوف (دورة خارجية توضيحية)، طلب احتساب ساعة واحدة',
    )
    expect(tr(`${TITLE}, 2 hours claimed`, 'ar')).toEndWith('طلب احتساب ساعتين')
    expect(tr(`${TITLE}, 4 hours claimed`, 'ar')).toEndWith(`طلب احتساب ${FSI}4${PDI} ساعات`)
    expect(tr(`${TITLE}, 12 hours claimed`, 'ar')).toEndWith(`طلب احتساب ${FSI}12${PDI} ساعة`)
    expect(tr(`${TITLE}, 1.5 hours claimed`, 'ar')).toEndWith(`طلب احتساب ${FSI}1.5${PDI} ساعة`)
    expect(tr(`${TITLE}, 3 credits claimed`, 'ar')).toEndWith(`${FSI}3${PDI} وحدات`)
  })

  test('a learner-typed Latin title is kept and isolated', () => {
    expect(tr('Barista Basics, 2 hours claimed', 'ar')).toBe(
      `${FSI}Barista Basics${PDI}، طلب احتساب ساعتين`,
    )
  })

  test('the recognised-amount error', () => {
    const ar = tr(
      'The recognised amount must be above zero and no more than the 2 hours claimed',
      'ar',
    )
    expect(ar).toContain('ساعتان')
    expect(ar).not.toMatch(LATIN)
  })

  test('seeded title, issuer and the renewal refresher', () => {
    expect(tr(TITLE, 'ar')).not.toMatch(LATIN)
    expect(tr('Demo Hospitality Institute', 'ar')).toBe('معهد الضيافة التجريبي')
    expect(tr('Renewal refresher course', 'ar')).toBe('الدورة التنشيطية للتجديد')
  })

  test('arabicCount', () => {
    expect(arabicCount(0, CPD_UNIT_WORDS.hour)).toBe(`${FSI}0${PDI} ساعة`)
    expect(arabicCount(10, CPD_UNIT_WORDS.hour)).toBe(`${FSI}10${PDI} ساعات`)
  })
})

describe('isolateLatin', () => {
  test('isolates each Latin run and number, and is idempotent', () => {
    const once = isolateLatin('البرنامج A: 420، البرنامج B: 1,260 و45.5%.')
    expect(once).toBe(
      `البرنامج ${FSI}A${PDI}: ${FSI}420${PDI}، البرنامج ${FSI}B${PDI}: ${FSI}1,260${PDI} و${FSI}45.5%${PDI}.`,
    )
    expect(isolateLatin(once)).toBe(once)
  })
})

describe('editable inputs holding stored English', () => {
  const ORIGINAL = 'Demo Academy, Room 1'

  test('shows Arabic, saves the original English when left unchanged', () => {
    const shown = shownValue(ORIGINAL, ORIGINAL, 'ar')
    expect(shown).toBe('الأكاديمية التجريبية، القاعة 1')
    expect(storedValue(shown, ORIGINAL, 'ar')).toBe(ORIGINAL)
    expect(storedValue('Room 4', ORIGINAL, 'ar')).toBe('Room 4')
    expect(shownValue('Room 4', ORIGINAL, 'ar')).toBe('Room 4')
  })

  test('English is a pass-through', () => {
    expect(shownValue(ORIGINAL, ORIGINAL, 'en')).toBe(ORIGINAL)
    expect(storedValue(ORIGINAL, ORIGINAL, 'en')).toBe(ORIGINAL)
  })

  test('CRM connection values have Arabic', () => {
    for (const value of [
      'Demo CRM (illustrative)',
      'Sandbox',
      'OAuth 2.0 client credentials (simulated)',
    ]) {
      expect(tr(value, 'ar')).not.toBe(value)
    }
  })
})

describe('date and time separators', () => {
  const START = '2026-10-29T06:00:00Z'
  const END = '2026-10-29T07:00:00Z'

  test('English keeps the Latin comma', () => {
    expect(listSep()).toBe(', ')
    expect(qatarDateTime(START)).toBe('29 Oct 2026, 09:00 Qatar time')
    expect(qatarRange(START, END)).toStartWith('Thu, 29 Oct, 09:00')
  })

  test('Arabic uses the Arabic comma', async () => {
    await setAppLanguage('ar')
    expect(listSep()).toBe('، ')
    expect(qatarDateTime(START)).not.toContain(',')
    expect(qatarDateTime(START)).toContain('، 09:00')
    expect(qatarRange(START, END)).not.toContain(',')
  })
})
