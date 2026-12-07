/**
 * Helpers for Arabic sentences that carry Latin text or numbers. In right-to-left text a run like
 * "البرنامج A: 420" can be reordered by the bidi algorithm; wrapping the Latin or number part in a
 * first-strong isolate (U+2068 … U+2069) keeps each fragment in place.
 */
export const FSI = '⁨'
export const PDI = '⁩'

/** Wraps `text` in a first-strong isolate. */
export const isolate = (text: string | number): string => `${FSI}${text}${PDI}`

/**
 * A Latin word run ("CRM", "Program", "Mariam Al-Kuwari") or a number ("420", "1,260", "45.5%",
 * "+3.2", "08:01"). A number never starts inside a word, so "v1" stays one Latin run.
 */
const LATIN_RUN =
  /[A-Za-z](?:[A-Za-z0-9._/'-]*[A-Za-z0-9])?(?: [A-Za-z](?:[A-Za-z0-9._/'-]*[A-Za-z0-9])?)*|(?<![A-Za-z0-9])[+-]?\d(?:[\d.,:/]*\d)?%?/gu

/**
 * Isolates every Latin word run and every number inside an Arabic sentence, so "البرنامج A: 420،
 * البرنامج B: 660" keeps its order right to left. Safe to apply twice: existing isolates are
 * removed first.
 */
export function isolateLatin(text: string): string {
  return text
    .replaceAll(FSI, '')
    .replaceAll(PDI, '')
    .replace(LATIN_RUN, (run) => isolate(run))
}

/** `twoOf` is the dual after a noun or preposition (genitive): "احتساب ساعتين". */
type CountWords = { one: string; two: string; twoOf: string; few: string; many: string }

/** Arabic count nouns for the CPD units (hours, credits). */
export const CPD_UNIT_WORDS: Readonly<{ hour: CountWords; credit: CountWords }> = {
  hour: { one: 'ساعة واحدة', two: 'ساعتان', twoOf: 'ساعتين', few: 'ساعات', many: 'ساعة' },
  credit: { one: 'وحدة واحدة', two: 'وحدتان', twoOf: 'وحدتين', few: 'وحدات', many: 'وحدة' },
}

/**
 * A number with its noun in Modern Standard Arabic agreement: 1 "ساعة واحدة", 2 "ساعتان",
 * 3 to 10 "3 ساعات", 11 and above (and decimals) "11 ساعة". The digits are isolated. `genitive`
 * gives the dual after a noun ("طلب احتساب ساعتين").
 */
export function arabicCount(
  value: number | string,
  words: CountWords,
  { genitive = false }: { genitive?: boolean } = {},
): string {
  const n = Number(value)
  if (n === 1) return words.one
  if (n === 2) return genitive ? words.twoOf : words.two
  const shown = isolate(value)
  if (Number.isInteger(n) && n >= 3 && n <= 10) return `${shown} ${words.few}`
  return `${shown} ${words.many}`
}
