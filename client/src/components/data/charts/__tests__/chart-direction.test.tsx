import { afterEach, describe, expect, test } from 'bun:test'
import { renderHook } from '@testing-library/react'
import { setAppLanguage } from '@/i18n'
import { useChartDirection } from '../axes'

afterEach(async () => {
  await setAppLanguage('en')
})

describe('useChartDirection', () => {
  test('English adds no axis props and keeps margins', () => {
    const { result } = renderHook(() => useChartDirection())
    expect(result.current.rtl).toBe(false)
    expect(result.current.categoryXAxis).toEqual({})
    expect(result.current.valueYAxis).toEqual({})
    expect(result.current.barValueXAxis).toEqual({})
    expect(result.current.barCategoryYAxis).toEqual({})
    const margin = { top: 4, right: 56, left: 0 }
    expect(result.current.margin(margin)).toBe(margin)
  })

  test('Arabic reverses the X axis, puts the Y axis on the right and swaps margins', async () => {
    await setAppLanguage('ar')
    const { result } = renderHook(() => useChartDirection())
    expect(result.current.rtl).toBe(true)
    expect(result.current.categoryXAxis).toEqual({ reversed: true })
    expect(result.current.valueYAxis).toEqual({ orientation: 'right' })
    expect(result.current.barValueXAxis).toEqual({ reversed: true })
    expect(result.current.barCategoryYAxis).toEqual({ orientation: 'right' })
    expect(result.current.margin({ top: 4, right: 56, left: 0 })).toEqual({
      top: 4,
      right: 0,
      left: 56,
    })
  })
})
