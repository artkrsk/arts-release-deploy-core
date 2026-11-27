/** Origin of an error: used as the console log prefix and as the key of getContextLabel */
export type ErrorContext =
  | 'version-sync'
  | 'changelog-sync'
  | 'webhook'
  | 'browser'
  | 'file-status'
  | 'settings'
  | 'general'
