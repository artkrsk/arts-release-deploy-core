/**
 * Version sync initialization - Free Version
 */
import React from 'react'
import { VersionSync } from './VersionSync'

const { render } = wp.element

/** Mount into the root div that inject-sync-ui creates; no-op when it is absent */
export const initVersionSync = () => {
  const container = document.getElementById('release-deploy-edd-version-sync-free-root')
  if (!container) {
    return
  }

  const downloadId = parseInt(container.dataset.downloadId || '0', 10)
  const nonce = container.dataset.nonce || ''
  const ajaxUrl = container.dataset.ajaxUrl || (window as any).ajaxurl

  // No data guard: the free VersionSync badge ignores these props

  render(
    <VersionSync
      downloadId={downloadId}
      currentVersion=""
      githubVersion=""
      lastSync={0}
      nonce={nonce}
      ajaxUrl={ajaxUrl}
      isFeatureAvailable={false}
    />,
    container
  )
}
