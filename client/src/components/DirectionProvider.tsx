import { Direction } from 'radix-ui'
import type { ReactNode } from 'react'
import { useDirection } from '@/i18n/useDirection'

/**
 * Gives every Radix primitive (menus, selects, tabs, radio groups, sliders) the active language's
 * direction, so arrow keys, alignment and submenus mirror in Arabic. English stays `ltr`, which
 * is Radix's default. Mounted once in `main.tsx`.
 */
export function DirectionProvider({ children }: { children: ReactNode }) {
  return <Direction.DirectionProvider dir={useDirection()}>{children}</Direction.DirectionProvider>
}
