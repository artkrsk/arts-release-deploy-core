import { TRANSLATION_FALLBACKS } from '../constants/TRANSLATION_FALLBACKS'
import type { IStringKeys } from '../interfaces/IStringKeys'

/**
 * Get translated string by key from backend configuration
 * Falls back to English defaults if translation is not found
 *
 * @param key - Translation key from IStringKeys
 * @returns Translated string, English fallback, or the key itself when neither exists
 */
export const getString = (key: keyof IStringKeys): string => {
  // Access global config passed from PHP backend
  if (window.releaseDeployEDD?.strings?.[key]) {
    return window.releaseDeployEDD.strings[key]
  }

  // Key missing from the backend strings (partial translation, or no config at all): use English defaults
  return TRANSLATION_FALLBACKS[key] || key
}
