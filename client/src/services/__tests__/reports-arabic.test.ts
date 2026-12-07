import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { setAppLanguage } from '@/i18n'
import type { DemoDb } from '@/mocks/db'
import { getOverview } from '../analytics.service'
import { reportText } from '../reports/labels'
import { exportReportCsv, getReportPage } from '../reports.service'
import { actAs, freshDemo } from './helpers'

let db: DemoDb

beforeEach(() => {
  db = freshDemo()
  actAs(db, 'user-admin')
})
afterEach(async () => {
  await setAppLanguage('en')
})

const header = (csv: string) => csv.replace(/^﻿/, '').split('\r\n')[0] ?? ''

describe('reports in Arabic', () => {
  test('report labels, statuses and lists render in Arabic; English is unchanged', () => {
    expect(reportText('Program A users', 'ar')).toBe('مستخدمو البرنامج A')
    expect(reportText('Learner ID', 'ar')).toBe('رقم المتعلّم')
    expect(reportText('Completed', 'ar')).toBe('مكتمل')
    expect(reportText('Pending review', 'ar')).toBe('قيد المراجعة')
    expect(reportText('Program A, Program B', 'ar')).toBe('البرنامج A، البرنامج B')
    expect(reportText('20 of 22', 'ar')).toBe('20 من 22')
    expect(reportText('Program A users', 'en')).toBe('Program A users')
  })

  test('the CSV has Arabic headers and a UTF-8 BOM in Arabic, English headers otherwise', async () => {
    const ar = await exportReportCsv('program-a', {}, 'ar')
    expect(ar.csv.startsWith('﻿')).toBe(true)
    expect(header(ar.csv)).toContain('رقم المتعلّم')
    expect(header(ar.csv)).toContain('تاريخ التسجيل في البرنامج (UTC)')
    const en = await exportReportCsv('program-a', {})
    expect(header(en.csv)).toContain('Learner ID')
    expect(en.rows).toBe(ar.rows)
  })

  test('an Arabic search matches the Arabic labels; numbers match English', async () => {
    const english = await getReportPage('sessions', { search: 'Demo meeting room' })
    await setAppLanguage('ar')
    const arabic = await getReportPage('sessions', { search: 'قاعة اجتماع تجريبية' })
    expect(arabic.total).toBe(english.total)
    expect(arabic.total).toBeGreaterThan(0)
    const overview = await getOverview({})
    await setAppLanguage('en')
    expect((await getOverview({})).kpis).toEqual(overview.kpis)
  })
})
