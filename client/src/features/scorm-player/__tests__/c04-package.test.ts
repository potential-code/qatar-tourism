import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Scorm2004API } from 'scorm-again/scorm2004'
import { withLang } from '../components/ScormPlayer'

/**
 * The C04 SCORM sample package runs for real in both languages: one package whose text follows
 * ?lang= on the launch URL. Checks direction and language, the Arabic text, and that the cmi data
 * (location, suspend data, score, completion) is identical in English and Arabic. Loaded from
 * client/public/scorm/qta-sample-c04 (bun run scorm:build).
 */

const ROOT = join(import.meta.dir, '../../../../public/scorm/qta-sample-c04')
const read = (file: string) => readFileSync(join(ROOT, file), 'utf8')
const FILES = ['runtime.js', 'strings.en.js', 'strings.ar.js', 'content.js']

type Scorm = Scorm2004API
type C04Strings = { title: string; stepLabel: string; saveExit: string }

declare global {
  interface Window {
    API_1484_11?: unknown
    QTA_C04_STRINGS?: Record<string, C04Strings>
  }
}

const run = (code: string) => new Function(code).call(globalThis)

function launch(lang: 'en' | 'ar' | null) {
  window.history.replaceState(null, '', lang ? `/scorm/c04/index.html?lang=${lang}` : '/x')
  const doc = new DOMParser().parseFromString(read('index.html'), 'text/html')
  document.documentElement.lang = 'en'
  document.documentElement.dir = 'ltr'
  document.body.innerHTML = doc.body.innerHTML.replace(/<script[^>]*><\/script>/g, '')
  for (const file of FILES) run(read(file))
}

const scormApi = (cmi: Record<string, unknown> = {}): Scorm => {
  const api = new Scorm2004API({ lmsCommitUrl: false, autocommit: false, logLevel: 5 })
  api.loadFromJSON({ cmi })
  window.API_1484_11 = api
  return api
}

const click = (selector: string) => {
  const el = document.querySelector<HTMLElement>(selector)
  if (!el) throw new Error(`No element matches ${selector}`)
  el.click()
}
const choose = (name: string, value: string) => {
  const input = document.querySelector<HTMLInputElement>(`input[name="${name}"][value="${value}"]`)
  if (!input) throw new Error(`No option ${name}=${value}`)
  input.checked = true
  input.dispatchEvent(new Event('change', { bubbles: true }))
}
const text = (selector: string) => document.querySelector(selector)?.textContent?.trim() ?? ''

/** Plays the whole module: practice answers, then a quiz with q2 wrong (80%). */
function playThrough(api: Scorm) {
  click('[data-go="scene-2"]')
  choose('scene-2', 'b')
  click('[data-check]')
  choose('scene-2', 'a')
  click('[data-check]')
  click('[data-go="scene-3"]')
  choose('scene-3', 'b')
  click('[data-check]')
  click('[data-go="scene-4"]')
  choose('scene-4', 'c')
  click('[data-check]')
  click('[data-go="scene-5"]')
  for (const [q, a] of Object.entries({ q1: 'b', q2: 'a', q3: 'd', q4: 'a', q5: 'b' })) choose(q, a)
  click('[data-submit-quiz]')
  return {
    location: api.cmi.location,
    suspendData: api.cmi.suspend_data,
    raw: api.cmi.score.raw,
    scaled: api.cmi.score.scaled,
    success: api.cmi.success_status,
    completion: api.cmi.completion_status,
  }
}

beforeEach(() => {
  document.body.innerHTML = ''
  delete window.QTA_C04_STRINGS
})
afterEach(() => {
  delete window.API_1484_11
  document.body.innerHTML = ''
  window.history.replaceState(null, '', '/')
})

describe('C04 SCORM package languages', () => {
  test('the manifest lists both string files', () => {
    const manifest = read('imsmanifest.xml')
    expect(manifest).toContain('<file href="strings.en.js"/>')
    expect(manifest).toContain('<file href="strings.ar.js"/>')
  })

  test('the launch URL carries the portal language', () => {
    expect(withLang('/scorm/qta-sample-c04/index.html', 'ar')).toBe(
      '/scorm/qta-sample-c04/index.html?lang=ar',
    )
    expect(withLang('/p/index.html?x=1#top', 'en')).toBe('/p/index.html?x=1&lang=en#top')
    expect(withLang('', 'ar')).toBe('')
  })

  test('English by default, left to right', () => {
    scormApi()
    launch(null)
    expect(document.documentElement.lang).toBe('en')
    expect(document.documentElement.dir).toBe('ltr')
    expect(text('.title')).toBe('Recovering a difficult service moment')
    expect(text('[data-exit]')).toBe('Save and exit')
  })

  test('?lang=ar renders the package in Arabic, right to left', () => {
    scormApi()
    launch('ar')
    const ar = window.QTA_C04_STRINGS?.ar as C04Strings
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
    expect(text('.title')).toBe(ar.title)
    expect(text('[data-exit]')).toBe(ar.saveExit)
    click('[data-go="scene-2"]')
    expect(text('.progress__label')).toBe('الخطوة 2 من 6')
    // No English left in the practice scene.
    expect(text('#app')).not.toMatch(/[A-Za-z]{3,}/)
  })

  test('every Arabic string key matches the English set', () => {
    run(read('strings.en.js'))
    run(read('strings.ar.js'))
    const keys = (value: unknown, prefix = ''): string[] =>
      value && typeof value === 'object' && !Array.isArray(value)
        ? Object.entries(value).flatMap(([k, v]) => keys(v, `${prefix}${k}.`))
        : [prefix]
    const en = keys(window.QTA_C04_STRINGS?.en)
    const ar = keys(window.QTA_C04_STRINGS?.ar)
    expect(ar.sort()).toEqual(en.sort())
  })

  test('cmi data, score and completion are identical in English and Arabic', () => {
    const results = (['en', 'ar'] as const).map((lang) => {
      delete window.QTA_C04_STRINGS
      const api = scormApi()
      launch(lang)
      return playThrough(api)
    })
    expect(results[0]).toEqual(results[1])
    expect(results[1]).toMatchObject({
      location: 'scene-6',
      raw: '80',
      success: 'passed',
      completion: 'completed',
    })
  })

  test('an English bookmark resumes in Arabic at the same step', () => {
    const first = scormApi()
    launch('en')
    click('[data-go="scene-2"]')
    choose('scene-2', 'a')
    click('[data-check]')
    click('[data-go="scene-3"]')
    scormApi({
      entry: 'resume',
      location: first.cmi.location,
      suspend_data: first.cmi.suspend_data,
    })
    launch('ar')
    expect(text('.progress__label')).toBe('الخطوة 3 من 6')
  })
})
