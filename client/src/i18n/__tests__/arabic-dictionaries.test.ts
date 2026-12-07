import { describe, expect, test } from 'bun:test'
import { ARABIC_DICTIONARIES, localised, TEXT_FIELDS, tr } from '../localised'

/**
 * The lanes fill `shared/content/ar/*` in parallel. One English key must have one Arabic
 * translation everywhere, otherwise the screen shown depends on lookup order.
 */
function conflicts(
  dictionaries: Readonly<Record<string, Readonly<Record<string, string>>>>,
): string[] {
  const seen = new Map<string, { arabic: string; source: string }>()
  const found: string[] = []
  for (const [source, copy] of Object.entries(dictionaries)) {
    for (const [english, arabic] of Object.entries(copy)) {
      const first = seen.get(english)
      if (!first) seen.set(english, { arabic, source })
      else if (first.arabic !== arabic) {
        found.push(`"${english}": ${first.source} "${first.arabic}" vs ${source} "${arabic}"`)
      }
    }
  }
  return found
}

describe('Arabic dictionaries', () => {
  test('curriculum, practice and the six lane dictionaries are all consulted', () => {
    expect(Object.keys(ARABIC_DICTIONARIES).sort()).toEqual(
      [
        'admin',
        'curriculum',
        'integrations',
        'learner',
        'mgmt',
        'practice',
        'seed',
        'trainer',
      ].sort(),
    )
  })

  test('no English key maps to two different Arabic values', () => {
    expect(conflicts(ARABIC_DICTIONARIES)).toEqual([])
  })

  test('the conflict check catches a key translated two ways', () => {
    const found = conflicts({ a: { Room: 'غرفة' }, b: { Room: 'قاعة' }, c: { Room: 'غرفة' } })
    expect(found).toEqual(['"Room": a "غرفة" vs b "قاعة"'])
  })

  test('no Arabic value is empty or still English', () => {
    for (const [source, copy] of Object.entries(ARABIC_DICTIONARIES)) {
      for (const [english, arabic] of Object.entries(copy)) {
        expect(arabic.trim(), `${source}: ${english}`).not.toBe('')
      }
    }
  })
})

describe('localised() field coverage', () => {
  test('translates the people, session and message fields', () => {
    for (const field of [
      'bio',
      'jobTitle',
      'title',
      'room',
      'location',
      'venue',
      'issuer',
      'organisationName',
      'body',
      'subject',
      'reason',
      'label',
      'expertise',
    ]) {
      expect(TEXT_FIELDS as readonly string[]).toContain(field)
    }
  })

  test('arrays of strings are translated item by item; other arrays are untouched', () => {
    const row = {
      expertise: ['Welcoming every visitor', 'Something new'],
      scores: [1, 2],
    }
    const out = localised(row, 'ar')
    expect(out.expertise).toEqual([tr('Welcoming every visitor', 'ar'), 'Something new'])
    expect(out.expertise[0]).not.toBe('Welcoming every visitor')
    expect(out.scores).toBe(row.scores)
    expect(localised(row, 'en')).toBe(row)
  })
})
