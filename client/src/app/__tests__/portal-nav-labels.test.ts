import { describe, expect, test } from 'bun:test'
import type { Role } from '@shared/roles'
import i18n from '@/i18n'
import { NAV_BY_ROLE, NAV_KEY_PREFIX, type NavItem } from '../navigation'

/** Untyped lookup: nav keys are built at runtime across namespaces. */
const translate = (key: string, lng: 'en' | 'ar') =>
  (i18n.t as unknown as (k: string, o: { lng: string }) => string)(key, { lng })

const flatten = (items: NavItem[]): NavItem[] =>
  items.flatMap((item) => [item, ...flatten(item.children ?? [])])

describe('portal nav labels', () => {
  for (const role of ['learner', 'trainer', 'admin'] as Role[]) {
    const items = NAV_BY_ROLE[role].flatMap((section) => flatten(section.items))

    test(`every ${role} item has a labelKey whose English is its label and which has Arabic`, () => {
      for (const item of items) {
        expect(item.labelKey, item.label).toBeDefined()
        const key = `${NAV_KEY_PREFIX[role]}${item.labelKey}`
        expect(translate(key, 'en'), key).toBe(item.label)
        const arabic = translate(key, 'ar')
        expect(arabic, key).not.toBe(key)
        expect(arabic, key).toMatch(/[؀-ۿ]/)
      }
    })
  }
})
