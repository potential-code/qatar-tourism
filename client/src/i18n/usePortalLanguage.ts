import type { Role } from '@shared/roles'
import { useEffect } from 'react'
import { enterForcedLanguage, type Language, leaveForcedLanguage } from './index'

/**
 * Language a portal pins, or null when the portal follows the visitor's choice. Every portal
 * (learner, trainer, admin) follows the saved language and direction, so this is null for all
 * roles. The hook and the forced-language API stay so a portal can pin a language again by
 * returning it here.
 */
export function portalLanguage(_portal: Role): Language | null {
  return null
}

/** Pins the portal's language while it is mounted (none today); restores the saved choice after. */
export function usePortalLanguage(portal: Role): void {
  useEffect(() => {
    const pinned = portalLanguage(portal)
    if (pinned === null) return
    void enterForcedLanguage(pinned)
    return () => {
      void leaveForcedLanguage()
    }
  }, [portal])
}
