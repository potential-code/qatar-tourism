import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import i18n, {
  enterForcedLanguage,
  LANGUAGE_STORAGE_KEY,
  leaveForcedLanguage,
  NAMESPACES,
  resources,
  setAppLanguage,
  storedLanguage,
} from '../index'
import { portalLanguage } from '../usePortalLanguage'

/** Dotted key paths of a nested JSON object. */
function keysOf(value: unknown, prefix = ''): string[] {
  if (value === null || typeof value !== 'object') return [prefix]
  return Object.entries(value as Record<string, unknown>).flatMap(([key, inner]) =>
    keysOf(inner, prefix ? `${prefix}.${key}` : key),
  )
}

/** i18next plural suffixes. Arabic uses all six; English uses one and other (or none). */
const AR_PLURAL_FORMS = ['zero', 'one', 'two', 'few', 'many', 'other'] as const
const PLURAL = /_(zero|one|two|few|many|other)$/

/** Key paths with plural suffixes folded, so `x_one`/`x_few` and `x` count as one key `x`. */
const baseKeys = (value: unknown) =>
  [...new Set(keysOf(value).map((key) => key.replace(PLURAL, '')))].sort()

describe('translation files', () => {
  for (const namespace of NAMESPACES) {
    test(`ar/${namespace}.json has exactly the keys of en/${namespace}.json`, () => {
      // Arabic has six plural forms where English has one or two: compare base keys.
      expect(baseKeys(resources.ar[namespace])).toEqual(baseKeys(resources.en[namespace]))
    })

    test(`ar/${namespace}.json gives every plural key all six Arabic forms`, () => {
      const keys = keysOf(resources.ar[namespace])
      const plural = new Set(keys.filter((k) => PLURAL.test(k)).map((k) => k.replace(PLURAL, '')))
      for (const base of plural) {
        for (const form of AR_PLURAL_FORMS) expect(keys).toContain(`${base}_${form}`)
      }
    })

    test(`ar/${namespace}.json has no empty values`, () => {
      const empty = keysOf(resources.ar[namespace]).filter((key) => {
        const value = key
          .split('.')
          .reduce<unknown>(
            (node, part) => (node as Record<string, unknown>)[part],
            resources.ar[namespace],
          )
        return typeof value === 'string' && value.trim() === ''
      })
      expect(empty).toEqual([])
    })
  }

  test('interpolation placeholders match between English and Arabic', () => {
    const placeholders = (text: string) => (text.match(/{{\w+}}/g) ?? []).sort()
    const flat = (tree: unknown, key: string) =>
      key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], tree)
    for (const namespace of NAMESPACES) {
      for (const key of keysOf(resources.en[namespace])) {
        const en = flat(resources.en[namespace], key)
        const ar = flat(resources.ar[namespace], key)
        if (typeof en === 'string' && typeof ar === 'string') {
          expect(placeholders(ar)).toEqual(placeholders(en))
        }
        // Arabic plural forms may drop {{count}} ("سجل واحد") but never invent a placeholder.
        if (typeof en === 'string' && ar === undefined) {
          for (const form of AR_PLURAL_FORMS) {
            const variant = flat(resources.ar[namespace], `${key.replace(PLURAL, '')}_${form}`)
            if (typeof variant !== 'string') continue
            const allowed = new Set([...placeholders(en), '{{count}}'])
            expect(placeholders(variant).filter((p) => !allowed.has(p))).toEqual([])
          }
        }
      }
    }
  })
})

describe('language switching', () => {
  beforeEach(async () => {
    localStorage.clear()
    await leaveForcedLanguage()
    await setAppLanguage('en')
  })
  afterEach(async () => {
    localStorage.clear()
    await leaveForcedLanguage()
  })

  test('defaults to English, left to right', () => {
    expect(storedLanguage()).toBe('en')
    expect(document.documentElement.lang).toBe('en')
    expect(document.documentElement.dir).toBe('ltr')
  })

  test('Arabic sets lang and dir on <html>, translates, and is remembered', async () => {
    await setAppLanguage('ar')
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
    expect(i18n.t('language.label')).toBe(resources.ar.common.language.label)
    expect(i18n.t('brand.name', { ns: 'public' })).toBe(resources.ar.public.brand.name)
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('ar')
    expect(storedLanguage()).toBe('ar')
  })

  test('switching back restores English and LTR', async () => {
    await setAppLanguage('ar')
    await setAppLanguage('en')
    expect(document.documentElement.lang).toBe('en')
    expect(document.documentElement.dir).toBe('ltr')
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en')
  })

  test('an unknown saved value falls back to English', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'fr')
    expect(storedLanguage()).toBe('en')
  })

  test('storage that throws never breaks switching', async () => {
    const original = Storage.prototype.setItem
    Storage.prototype.setItem = () => {
      throw new Error('blocked')
    }
    try {
      await setAppLanguage('ar')
      expect(document.documentElement.dir).toBe('rtl')
    } finally {
      Storage.prototype.setItem = original
    }
  })
})

describe('portal language scoping', () => {
  beforeEach(async () => {
    localStorage.clear()
    await leaveForcedLanguage()
    await setAppLanguage('ar')
  })
  afterEach(async () => {
    localStorage.clear()
    await leaveForcedLanguage()
    await setAppLanguage('en')
  })

  test('no portal pins a language: learner, trainer and admin follow the saved choice', () => {
    expect(portalLanguage('learner')).toBeNull()
    expect(portalLanguage('trainer')).toBeNull()
    expect(portalLanguage('admin')).toBeNull()
  })

  test('the saved Arabic choice stays Arabic and RTL with nothing pinned', () => {
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
    expect(storedLanguage()).toBe('ar')
  })

  test('the forced-language API still pins and restores when a screen uses it', async () => {
    await enterForcedLanguage('en')
    expect(document.documentElement.lang).toBe('en')
    expect(document.documentElement.dir).toBe('ltr')
    expect(storedLanguage()).toBe('ar')

    await setAppLanguage('ar')
    expect(document.documentElement.dir).toBe('ltr')

    await leaveForcedLanguage()
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
  })
})
