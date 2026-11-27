import { useEffect, useState } from 'react'
import type {
  IRateLimit,
  IUseTokenValidationConfig,
  IUseTokenValidationReturn
} from '../interfaces'
import { GitHubService } from '../services'
import type { TValidationStatus } from '../types'

/**
 * Custom hook for GitHub token validation and rate limit fetching
 * Separates business logic from TokenField UI component
 *
 * @param config - Configuration object
 * @returns Token validation state and functions
 */
export function useTokenValidation({
  initialToken,
  ajaxUrl,
  nonce,
  isConstantDefined,
  gitHubService = GitHubService
}: IUseTokenValidationConfig): IUseTokenValidationReturn {
  const [status, setStatus] = useState<TValidationStatus>('idle')
  const [rateLimit, setRateLimit] = useState<IRateLimit | null>(null)
  const [isLoadingRateLimit, setIsLoadingRateLimit] = useState(false)

  /** Validate a GitHub token and fetch rate limit if valid */
  const validateToken = async (token: string) => {
    if (!token && !isConstantDefined) {
      setStatus('idle')
      setRateLimit(null)
      return
    }

    setStatus('checking')

    try {
      const isValid = await gitHubService.testConnection(ajaxUrl, nonce, token || '')

      setStatus(isValid ? 'valid' : 'invalid')

      // Fetch rate limit if connection is valid
      if (isValid) {
        const limit = await gitHubService.getRateLimit(ajaxUrl, nonce, token || '')
        setRateLimit(limit)
      } else {
        setRateLimit(null)
      }
    } catch (_error) {
      setStatus('invalid')
      setRateLimit(null)
    }
  }

  /** Refresh the validation status and rate limit */
  const refreshStatus = async (token: string) => {
    if (status === 'checking' || isLoadingRateLimit) {
      return
    }

    // Nothing to refresh without a token or a PHP-constant token
    if (!token && !isConstantDefined) {
      return
    }

    setIsLoadingRateLimit(true)

    try {
      await validateToken(token)
    } catch (_error) {
      // Error handling is done in validateToken
    } finally {
      setIsLoadingRateLimit(false)
    }
  }

  // Auto-validate on mount if token exists
  useEffect(() => {
    if (initialToken || isConstantDefined) {
      validateToken(initialToken)
    }
  }, [])

  return {
    status,
    rateLimit,
    isLoadingRateLimit,
    validateToken,
    refreshStatus
  }
}
