/** Error handler options interface */
export interface ErrorOptions {
  /** Emit a console warning (defaults to false); no UI notification is rendered */
  notify?: boolean
  /** Additional details for logging */
  details?: any
  /** Whether this is a critical error that should always be logged */
  critical?: boolean
}
