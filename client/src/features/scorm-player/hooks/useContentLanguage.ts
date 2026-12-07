import type { ContentLanguage } from '@shared/constants'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

/**
 * The content-language control is separate from the portal language. "portal" (the default)
 * follows the portal; "en" and "ar" pin the lesson to one language whatever the portal shows.
 * A pin lasts only while the portal stays in the language it was chosen under: toggling the
 * portal language resets the control to "portal", so the portal toggle always changes the
 * lesson too. The choice is a per-viewer convenience kept in localStorage (guarded: storage
 * can throw).
 */
export type ContentLanguagePreference = 'portal' | ContentLanguage

export const CONTENT_LANGUAGE_KEY = 'qta-content-language'

const isPreference = (value: unknown): value is ContentLanguagePreference =>
  value === 'portal' || value === 'en' || value === 'ar'

const isLanguage = (value: unknown): value is ContentLanguage => value === 'en' || value === 'ar'

/** Stored as "<preference>@<portal language it was chosen under>", e.g. "en@ar". */
export function readContentLanguagePreference(portal: ContentLanguage): ContentLanguagePreference {
  try {
    const saved = globalThis.localStorage?.getItem(CONTENT_LANGUAGE_KEY) ?? ''
    const [preference, chosenUnder] = saved.split('@')
    // A pin chosen under another portal language (or saved before pins recorded one) is stale.
    if (!isPreference(preference) || !isLanguage(chosenUnder) || chosenUnder !== portal) {
      return 'portal'
    }
    return preference
  } catch {
    return 'portal'
  }
}

function writeContentLanguagePreference(value: ContentLanguagePreference, portal: ContentLanguage) {
  try {
    globalThis.localStorage?.setItem(CONTENT_LANGUAGE_KEY, `${value}@${portal}`)
  } catch {
    // Private mode or blocked storage: the choice lasts for this page only.
  }
}

/** The language a preference resolves to, given the portal's current language. */
export const resolveContentLanguage = (
  preference: ContentLanguagePreference,
  portal: string,
): ContentLanguage => (preference === 'portal' ? (portal === 'ar' ? 'ar' : 'en') : preference)

export function useContentLanguage() {
  const { i18n } = useTranslation()
  const portal: ContentLanguage = i18n.language === 'ar' ? 'ar' : 'en'
  const [preference, setPreferenceState] = useState<ContentLanguagePreference>(() =>
    readContentLanguagePreference(portal),
  )
  const setPreference = useCallback(
    (value: ContentLanguagePreference) => {
      writeContentLanguagePreference(value, portal)
      setPreferenceState(value)
    },
    [portal],
  )

  // The portal toggle wins: switching the portal language drops any pin back to "portal".
  const lastPortal = useRef(portal)
  useEffect(() => {
    if (lastPortal.current === portal) return
    lastPortal.current = portal
    writeContentLanguagePreference('portal', portal)
    setPreferenceState('portal')
  }, [portal])

  return {
    preference,
    setPreference,
    portal,
    /** What the lesson should be shown in right now. */
    language: resolveContentLanguage(preference, portal),
  }
}
