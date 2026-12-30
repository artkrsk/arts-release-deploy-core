// src/changelog-sync/ChangelogSync.tsx
import React2 from "react";

// src/components/ProBadge.tsx
import React from "react";

// src/utils/errorHandler.ts
function handleError(error, context, options = {}) {
  const { notify = false, details = null, critical = false } = options;
  const errorMessage = getErrorMessage(error);
  const consoleMessage = `[EDD Release Deploy - ${context}] ${errorMessage}`;
  if (critical) {
    console.error(consoleMessage, details || "");
  }
  if (notify) {
    console.warn(`[${context}] ${errorMessage}`);
  }
  return {
    message: errorMessage,
    context,
    details
  };
}
function getErrorMessage(error) {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string") {
    return error;
  }
  if (error && typeof error === "object" && "message" in error) {
    return String(error.message);
  }
  return "An unknown error occurred";
}
function getContextLabel(context) {
  const labels = {
    "version-sync": "Version Sync",
    "changelog-sync": "Changelog Sync",
    webhook: "Webhook",
    browser: "File Browser",
    "file-status": "File Status",
    settings: "Settings",
    general: "Release Deploy"
  };
  return labels[context] || "Error";
}

// src/constants/api.ts
var API_ACTIONS = {
  GET_REPOS: "edd_release_deploy_get_repos",
  GET_RELEASES: "edd_release_deploy_get_releases",
  TEST_FILE: "edd_release_deploy_test_file",
  TEST_CONNECTION: "edd_release_deploy_test_connection",
  CLEAR_CACHE: "edd_release_deploy_clear_cache",
  GET_RATE_LIMIT: "edd_release_deploy_get_rate_limit"
};

// src/constants/dom.ts
var EDD_SELECTORS = {
  /** EDD file upload input field */
  UPLOAD_FIELD: ".edd_repeatable_upload_field",
  /** Wrapper around EDD file upload field */
  UPLOAD_WRAPPER: ".edd_repeatable_upload_wrapper",
  /** EDD file name input field */
  NAME_FIELD: ".edd_repeatable_name_field",
  /** Container for EDD file upload field */
  UPLOAD_FIELD_CONTAINER: ".edd_repeatable_upload_field_container",
  /** EDD repeatable row standard fields container */
  REPEATABLE_ROW: ".edd-repeatable-row-standard-fields",
  /** EDD Software Licensing version field */
  VERSION_FIELD: "#edd_sl_version",
  /** EDD Software Licensing changelog field (TinyMCE editor ID) */
  CHANGELOG_FIELD: "#edd_sl_changelog",
  /** Label for changelog field */
  CHANGELOG_LABEL: 'label[for="edd_sl_changelog"]'
};

// src/constants/TRANSLATION_FALLBACKS.ts
var TRANSLATION_FALLBACKS = {
  // Common strings
  "common.getPro": "Get Pro",
  "common.fixIt": "Fix It",
  // Token field strings
  "token.checking": "Checking connection...",
  "token.connected": "Connected",
  "token.invalid": "Invalid GitHub token",
  "token.apiCalls": "API calls remaining",
  "token.managedViaConstant": "Managed via PHP constant",
  "token.constantHelp": "Token is defined via EDD_RELEASE_DEPLOY_TOKEN constant (typically in wp-config.php)",
  "token.enterHelp": "Enter your GitHub PAT with repo scope. You can also define EDD_RELEASE_DEPLOY_TOKEN constant in wp-config.php",
  "token.hide": "Hide token",
  "token.show": "Show token",
  "token.refresh": "Click to refresh",
  "token.howToCreate": "How to Create a GitHub Token",
  "token.instruction1": "Go to GitHub.com \u2192 Settings \u2192 Developer settings \u2192 Personal access tokens \u2192 Tokens (classic)",
  "token.instruction2": 'Click "Generate new token (classic)"',
  "token.instruction3": 'Give your token a descriptive name (e.g., "WordPress EDD")',
  "token.instruction4": 'Select the "repo" scope (full control of private repositories)',
  "token.instruction5": 'Click "Generate token" and copy the token immediately',
  "token.instruction6": "Paste the token in the field above and it will be validated automatically",
  // File status strings
  "file.testing": "Testing...",
  "file.ready": "Ready",
  "file.networkError": "Network error",
  "file.retest": "Click to re-test",
  "file.retry": "Click to retry",
  // Sync strings
  "sync.autoVersionSync": "Auto Version Sync",
  "sync.autoChangelogSync": "Auto Changelog Sync"
};

// src/constants/ui.ts
var INTERVALS = {
  POLL: 600,
  DEBOUNCE: 600
};
var SIZE_UNITS = ["B", "KB", "MB", "GB"];
var GITHUB_PROTOCOL = "edd-release-deploy://";

// src/utils/format.ts
function formatSize(bytes) {
  let size = bytes;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < SIZE_UNITS.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  return `${size.toFixed(1)} ${SIZE_UNITS[unitIndex]}`;
}

// src/utils/getString.ts
var getString = (key) => {
  if (window.releaseDeployEDD?.strings?.[key]) {
    return window.releaseDeployEDD.strings[key];
  }
  return TRANSLATION_FALLBACKS[key] || key;
};

// src/utils/github.ts
function parseGitHubUrl(url) {
  if (!url?.startsWith(GITHUB_PROTOCOL)) {
    return null;
  }
  const clean = url.replace(GITHUB_PROTOCOL, "");
  const parts = clean.split("/");
  if (parts.length >= 4 && parts[0] && parts[1] && parts[2] && parts[3]) {
    return {
      owner: parts[0],
      repo: parts[1],
      release: parts[2],
      filename: parts[3]
    };
  }
  return null;
}
function buildGitHubUrl(repo, release, filename) {
  return `${GITHUB_PROTOCOL}${repo}/${release}/${filename}`;
}

// src/components/ProBadge.tsx
var ProBadge = ({
  label,
  icon,
  showWrapper = true,
  renderAsLink = true,
  href,
  text,
  status = "default",
  openInNewWindow = true
}) => {
  const badgeText = text || getString("common.getPro");
  const statusClass = status !== "default" ? ` arts-license-pro-badge_${status}` : "";
  const badgeClassName = `arts-license-pro-badge${statusClass}`;
  const shouldRenderAsLink = renderAsLink && href;
  const badge = shouldRenderAsLink ? /* @__PURE__ */ React.createElement(
    "a",
    {
      href,
      className: badgeClassName,
      "aria-label": `${badgeText} - Pro feature`,
      ...openInNewWindow && { target: "_blank", rel: "noopener noreferrer" }
    },
    badgeText
  ) : /* @__PURE__ */ React.createElement("span", { className: badgeClassName, role: "status", "aria-label": `${badgeText} - Pro feature` }, badgeText);
  if (!showWrapper) {
    return badge;
  }
  return /* @__PURE__ */ React.createElement("span", { className: "arts-license-pro-badge-wrapper" }, icon && /* @__PURE__ */ React.createElement("span", { className: `dashicons ${icon}`, role: "img", "aria-hidden": "true" }), label && /* @__PURE__ */ React.createElement("span", { className: "arts-license-pro-badge-wrapper__label" }, label), badge);
};

// src/changelog-sync/ChangelogSync.tsx
var ChangelogSync = (_props) => {
  const purchaseUrl = window.releaseDeployEDD?.purchaseUrl || "";
  return /* @__PURE__ */ React2.createElement(
    ProBadge,
    {
      label: getString("sync.autoChangelogSync"),
      icon: "dashicons-media-document",
      text: getString("common.getPro"),
      showWrapper: true,
      renderAsLink: true,
      href: purchaseUrl,
      status: "default",
      openInNewWindow: true
    }
  );
};

// src/changelog-sync/init.tsx
import React3 from "react";
var { render } = wp.element;
var initChangelogSync = () => {
  const container = document.getElementById("release-deploy-edd-changelog-sync-free-root");
  if (!container) {
    return;
  }
  const downloadId = parseInt(container.dataset.downloadId || "0", 10);
  const nonce = container.dataset.nonce || "";
  const ajaxUrl = container.dataset.ajaxUrl || window.ajaxurl;
  render(
    /* @__PURE__ */ React3.createElement(
      ChangelogSync,
      {
        downloadId,
        nonce,
        ajaxUrl,
        isFeatureAvailable: false,
        lastSync: 0,
        isLinked: false
      }
    ),
    container
  );
};

// src/hooks/useFileInputMonitor.ts
import { useEffect, useRef, useState } from "react";
function useFileInputMonitor({
  initialUrl,
  rootElement,
  onUrlChange,
  debounceDelay = INTERVALS.DEBOUNCE,
  pollInterval = INTERVALS.POLL
}) {
  const [currentUrl, setCurrentUrl] = useState(initialUrl);
  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    const statusElement = rootElement || document.querySelector(`[data-file-url="${initialUrl}"]`);
    if (!statusElement) return;
    const wrapper = statusElement.closest(EDD_SELECTORS.UPLOAD_WRAPPER);
    if (!wrapper) return;
    const fileInput = wrapper.querySelector(EDD_SELECTORS.UPLOAD_FIELD);
    if (!fileInput) return;
    let debounceTimer = null;
    let lastValue = fileInput.value;
    const handleInputChange = () => {
      const newValue = fileInput.value;
      if (newValue === lastValue) return;
      lastValue = newValue;
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }
      setCurrentUrl(newValue);
      if (newValue?.startsWith(GITHUB_PROTOCOL)) {
        debounceTimer = window.setTimeout(() => {
          if (isMountedRef.current) {
            onUrlChange(newValue);
          }
        }, debounceDelay);
      } else {
        onUrlChange(newValue);
      }
    };
    fileInput.addEventListener("input", handleInputChange);
    fileInput.addEventListener("change", handleInputChange);
    const poll = window.setInterval(() => {
      const currentValue = fileInput.value;
      if (currentValue !== lastValue) {
        handleInputChange();
      }
    }, pollInterval);
    return () => {
      isMountedRef.current = false;
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }
      clearInterval(poll);
      fileInput.removeEventListener("input", handleInputChange);
      fileInput.removeEventListener("change", handleInputChange);
    };
  }, [rootElement, initialUrl, onUrlChange, debounceDelay, pollInterval]);
  return { currentUrl };
}

// src/hooks/useFileValidation.ts
import { useEffect as useEffect2, useRef as useRef2, useState as useState2 } from "react";

// src/services/GitHubService.ts
var GitHubServiceClass = class {
  constructor(fetcher = fetch.bind(globalThis), actions = API_ACTIONS) {
    this.fetcher = fetcher;
    this.actions = actions;
  }
  /** Create FormData for WordPress AJAX request */
  createFormData(action, nonce, data) {
    const formData = new FormData();
    formData.append("action", action);
    formData.append("nonce", nonce);
    if (data) {
      Object.entries(data).forEach(([key, value]) => {
        formData.append(key, value);
      });
    }
    return formData;
  }
  /** Test if a GitHub file exists and get its info; throws on failure, with the server `code` on the error when present */
  async testFile(ajaxUrl, nonce, fileUrl, signal) {
    const formData = this.createFormData(this.actions.TEST_FILE, nonce, {
      file_url: fileUrl
    });
    const fetchOptions = {
      method: "POST",
      body: formData
    };
    if (signal) {
      fetchOptions.signal = signal;
    }
    const response = await this.fetcher(ajaxUrl, fetchOptions);
    const data = await response.json();
    if (!data.success) {
      const error = new Error(data.data?.message || "Test failed");
      if (data.data?.code) {
        error.code = data.data.code;
      }
      throw error;
    }
    if (data.data === void 0) {
      throw new Error("Test succeeded but returned no data");
    }
    return data.data;
  }
  /** Test GitHub token connection */
  async testConnection(ajaxUrl, nonce, token) {
    const formData = this.createFormData(this.actions.TEST_CONNECTION, nonce, {
      token
    });
    const response = await this.fetcher(ajaxUrl, {
      method: "POST",
      body: formData
    });
    const data = await response.json();
    return data.success;
  }
  /** Get GitHub API rate limit; best-effort, returns null on any failure instead of throwing */
  async getRateLimit(ajaxUrl, nonce, token = "") {
    const formData = this.createFormData(this.actions.GET_RATE_LIMIT, nonce, {
      token
    });
    try {
      const response = await this.fetcher(ajaxUrl, {
        method: "POST",
        body: formData
      });
      const data = await response.json();
      if (!data.success) {
        return null;
      }
      return data.data?.rate_limit || null;
    } catch (_error) {
      return null;
    }
  }
};
var defaultInstance = new GitHubServiceClass();
var GitHubService = {
  testFile: defaultInstance.testFile.bind(defaultInstance),
  testConnection: defaultInstance.testConnection.bind(defaultInstance),
  getRateLimit: defaultInstance.getRateLimit.bind(defaultInstance)
};
var createGitHubService = (fetcher) => new GitHubServiceClass(fetcher);

// src/hooks/useFileValidation.ts
function useFileValidation({
  fileUrl,
  ajaxUrl,
  nonce,
  gitHubService = GitHubService
}) {
  const [status, setStatus] = useState2("idle");
  const [result, setResult] = useState2(null);
  const [error, setError] = useState2(null);
  const [errorCode, setErrorCode] = useState2(null);
  const abortControllerRef = useRef2(null);
  const isMountedRef = useRef2(true);
  const testFile = async (urlToTest) => {
    const url = urlToTest || fileUrl;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    if (isMountedRef.current) {
      setStatus("testing");
      setError(null);
      setErrorCode(null);
    }
    try {
      const testResult = await gitHubService.testFile(ajaxUrl, nonce, url, abortController.signal);
      if (abortController.signal.aborted) {
        return;
      }
      if (isMountedRef.current) {
        setStatus("ready");
        setResult(testResult);
      }
    } catch (e) {
      if (e.name === "AbortError") {
        return;
      }
      if (!abortController.signal.aborted && isMountedRef.current) {
        setStatus("error");
        let errorMessage = e instanceof Error ? e.message : getString("file.networkError");
        if (errorMessage.includes("not found in repository")) {
          errorMessage = "Release not found";
        } else if (errorMessage.includes("Repository not found")) {
          errorMessage = "Repository not found";
        } else if (errorMessage.includes("Asset not found")) {
          errorMessage = "File not found";
        } else if (errorMessage.includes("&quot;") || errorMessage.includes("&amp;")) {
          const textarea = document.createElement("textarea");
          textarea.innerHTML = errorMessage;
          errorMessage = textarea.value;
          if (errorMessage.includes("not found in repository")) {
            errorMessage = "Release not found";
          } else if (errorMessage.includes("Repository not found")) {
            errorMessage = "Repository not found";
          } else if (errorMessage.includes("Asset not found")) {
            errorMessage = "File not found";
          }
        }
        setError(errorMessage);
        setErrorCode(e?.code || null);
      }
    } finally {
      if (abortControllerRef.current === abortController) {
        abortControllerRef.current = null;
      }
    }
  };
  useEffect2(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, []);
  return {
    status,
    result,
    error,
    errorCode,
    testFile
  };
}

// src/hooks/useGitHubFiles.ts
import { useEffect as useEffect3, useRef as useRef3, useState as useState3 } from "react";
function useGitHubFiles() {
  const [hasGitHubFiles, setHasGitHubFiles] = useState3(false);
  const linkedGitHubFileRef = useRef3(null);
  const isMountedRef = useRef3(true);
  const getFirstGitHubFile = () => {
    const fileInputs = document.querySelectorAll(
      EDD_SELECTORS.UPLOAD_FIELD
    );
    for (let i = 0; i < fileInputs.length; i++) {
      const input = fileInputs[i];
      if (input.value?.startsWith(GITHUB_PROTOCOL)) {
        return input.value;
      }
    }
    return null;
  };
  const checkForGitHubFiles = () => {
    const fileInputs = document.querySelectorAll(
      EDD_SELECTORS.UPLOAD_FIELD
    );
    let foundGitHub = false;
    const currentGitHubFile = getFirstGitHubFile();
    for (let i = 0; i < fileInputs.length; i++) {
      const input = fileInputs[i];
      if (input.value?.startsWith(GITHUB_PROTOCOL)) {
        foundGitHub = true;
        break;
      }
    }
    if (isMountedRef.current) {
      setHasGitHubFiles(foundGitHub);
      if (linkedGitHubFileRef.current && currentGitHubFile !== linkedGitHubFileRef.current) {
        linkedGitHubFileRef.current = null;
        return true;
      }
    }
    return false;
  };
  const startPolling = (onFileChange) => {
    const pollInterval = window.setInterval(() => {
      const currentInputs = document.querySelectorAll(
        EDD_SELECTORS.UPLOAD_FIELD
      );
      currentInputs.forEach((input) => {
        const currentValue = input.value;
        const previousValue = input.getAttribute("data-prev-value");
        if (currentValue !== previousValue) {
          input.setAttribute("data-prev-value", currentValue);
          if (checkForGitHubFiles() && onFileChange) {
            onFileChange();
          }
        }
      });
    }, INTERVALS.POLL);
    return pollInterval;
  };
  useEffect3(() => {
    isMountedRef.current = true;
    checkForGitHubFiles();
    return () => {
      isMountedRef.current = false;
    };
  }, []);
  return {
    hasGitHubFiles,
    linkedGitHubFileRef,
    getFirstGitHubFile,
    checkForGitHubFiles,
    startPolling
  };
}

// src/hooks/usePolling.ts
import { useEffect as useEffect4, useRef as useRef4 } from "react";
function usePolling(callback, interval, enabled = true) {
  const intervalRef = useRef4(null);
  const callbackRef = useRef4(callback);
  useEffect4(() => {
    callbackRef.current = callback;
  }, [callback]);
  useEffect4(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (enabled && interval > 0) {
      intervalRef.current = setInterval(() => {
        callbackRef.current();
      }, interval);
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [interval, enabled]);
  const stopPolling = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };
  const trigger = () => {
    callbackRef.current();
  };
  return {
    stopPolling,
    trigger
  };
}
function useTimeouts() {
  const timeoutsRef = useRef4(/* @__PURE__ */ new Set());
  const setTrackedTimeout = (callback, delay) => {
    const timeoutId = setTimeout(() => {
      callback();
      timeoutsRef.current.delete(timeoutId);
    }, delay);
    timeoutsRef.current.add(timeoutId);
    return timeoutId;
  };
  const clearTrackedTimeout = (timeoutId) => {
    clearTimeout(timeoutId);
    timeoutsRef.current.delete(timeoutId);
  };
  const clearAllTimeouts = () => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current.clear();
  };
  useEffect4(() => {
    return () => {
      clearAllTimeouts();
    };
  }, []);
  return {
    setTrackedTimeout,
    clearTrackedTimeout,
    clearAllTimeouts
  };
}

// src/hooks/useTokenValidation.ts
import { useEffect as useEffect5, useState as useState4 } from "react";
function useTokenValidation({
  initialToken,
  ajaxUrl,
  nonce,
  isConstantDefined,
  gitHubService = GitHubService
}) {
  const [status, setStatus] = useState4("idle");
  const [rateLimit, setRateLimit] = useState4(null);
  const [isLoadingRateLimit, setIsLoadingRateLimit] = useState4(false);
  const validateToken = async (token) => {
    if (!token && !isConstantDefined) {
      setStatus("idle");
      setRateLimit(null);
      return;
    }
    setStatus("checking");
    try {
      const isValid = await gitHubService.testConnection(ajaxUrl, nonce, token || "");
      setStatus(isValid ? "valid" : "invalid");
      if (isValid) {
        const limit = await gitHubService.getRateLimit(ajaxUrl, nonce, token || "");
        setRateLimit(limit);
      } else {
        setRateLimit(null);
      }
    } catch (_error) {
      setStatus("invalid");
      setRateLimit(null);
    }
  };
  const refreshStatus = async (token) => {
    if (status === "checking" || isLoadingRateLimit) {
      return;
    }
    if (!token && !isConstantDefined) {
      return;
    }
    setIsLoadingRateLimit(true);
    try {
      await validateToken(token);
    } catch (_error) {
    } finally {
      setIsLoadingRateLimit(false);
    }
  };
  useEffect5(() => {
    if (initialToken || isConstantDefined) {
      validateToken(initialToken);
    }
  }, []);
  return {
    status,
    rateLimit,
    isLoadingRateLimit,
    validateToken,
    refreshStatus
  };
}

// src/metabox/FileStatus.tsx
import React4 from "react";
var FileStatus = ({
  fileUrl: initialUrl,
  rootElement
}) => {
  const ajaxUrl = window.releaseDeployEDD?.ajaxUrl || "";
  const nonce = window.releaseDeployEDD?.contexts?.settings?.nonce || window.releaseDeployEDD?.contexts?.browser?.nonce || "";
  const { status, result, error, errorCode, testFile } = useFileValidation({
    fileUrl: initialUrl,
    ajaxUrl,
    nonce,
    enabled: false
    // We'll trigger manually when URL changes
  });
  const noOp = React4.useCallback(() => {
  }, []);
  const { currentUrl } = useFileInputMonitor({
    initialUrl,
    rootElement,
    onUrlChange: noOp
    // Stable empty callback since we handle changes via useEffect
  });
  const lastTestedUrl = React4.useRef("");
  React4.useEffect(() => {
    if (currentUrl?.startsWith(GITHUB_PROTOCOL)) {
      if (currentUrl !== lastTestedUrl.current) {
        lastTestedUrl.current = currentUrl;
        testFile(currentUrl);
      }
    }
  }, [currentUrl]);
  if (!currentUrl?.startsWith(GITHUB_PROTOCOL)) {
    return null;
  }
  if (status === "idle") {
    return null;
  }
  return /* @__PURE__ */ React4.createElement(
    "span",
    {
      onClick: () => status !== "testing" && testFile(currentUrl),
      className: `release-deploy-edd-file-status release-deploy-edd-file-status_${status}`,
      title: status === "ready" ? getString("file.retest") : status === "error" ? getString("file.retry") : ""
    },
    status === "testing" && /* @__PURE__ */ React4.createElement("span", { className: "release-deploy-edd-file-status__message" }, /* @__PURE__ */ React4.createElement("span", { className: "release-deploy-edd-icon_loading" }), getString("file.testing")),
    status === "ready" && result && /* @__PURE__ */ React4.createElement("span", { className: "release-deploy-edd-file-status__message" }, /* @__PURE__ */ React4.createElement("span", { className: "release-deploy-edd-icon_success" }), getString("file.ready"), " (", formatSize(result.size), ")"),
    status === "error" && /* @__PURE__ */ React4.createElement(React4.Fragment, null, /* @__PURE__ */ React4.createElement("span", { className: "release-deploy-edd-file-status__message" }, /* @__PURE__ */ React4.createElement("span", { className: "release-deploy-edd-icon_error" }), error), errorCode === "pro_feature" && /* @__PURE__ */ React4.createElement(React4.Fragment, null, " ", /* @__PURE__ */ React4.createElement(
      ProBadge,
      {
        showWrapper: false,
        renderAsLink: true,
        href: window.releaseDeployEDD?.purchaseUrl || "#",
        text: getString("common.getPro"),
        status: "default"
      }
    )), error?.toLowerCase().includes("token") && /* @__PURE__ */ React4.createElement(React4.Fragment, null, " ", /* @__PURE__ */ React4.createElement(
      ProBadge,
      {
        showWrapper: false,
        renderAsLink: true,
        href: window.releaseDeployEDD?.settingsUrl || "#",
        text: getString("common.fixIt"),
        status: "warning"
      }
    )))
  );
};

// src/metabox/inject-sync-ui.ts
function injectVersionSyncUI() {
  const metaboxData = window.releaseDeployEDD?.contexts?.metabox;
  if (!metaboxData?.versionSync?.enabled) {
    return;
  }
  setTimeout(() => {
    const versionField = document.querySelector(EDD_SELECTORS.VERSION_FIELD);
    if (!versionField) {
      return;
    }
    const isPro = window.releaseDeployEDD?.features?.versionSync || false;
    const rootSuffix = isPro ? "pro" : "free";
    const rootElement = document.createElement("div");
    rootElement.id = `release-deploy-edd-version-sync-${rootSuffix}-root`;
    rootElement.className = "release-deploy-edd-sync-root";
    const nextNode = versionField.nextSibling;
    if (nextNode && nextNode.nodeType === Node.TEXT_NODE) {
      versionField.parentNode?.insertBefore(rootElement, nextNode.nextSibling);
    } else {
      versionField.parentNode?.insertBefore(rootElement, versionField.nextSibling);
    }
    document.dispatchEvent(new CustomEvent("release-deploy-edd-version-sync-ready"));
  }, 100);
}
function injectChangelogSyncUI() {
  const metaboxData = window.releaseDeployEDD?.contexts?.metabox;
  if (!metaboxData?.changelogSync?.enabled) {
    return;
  }
  const _changelogSyncData = metaboxData.changelogSync;
  setTimeout(() => {
    const changelogField = document.querySelector(EDD_SELECTORS.CHANGELOG_FIELD);
    if (!changelogField) {
      return;
    }
    const isPro = window.releaseDeployEDD?.features?.changelogSync || false;
    const rootSuffix = isPro ? "pro" : "free";
    const rootElement = document.createElement("div");
    rootElement.id = `release-deploy-edd-changelog-sync-${rootSuffix}-root`;
    rootElement.className = "release-deploy-edd-sync-root";
    const changelogLabel = document.querySelector(EDD_SELECTORS.CHANGELOG_LABEL);
    if (changelogLabel) {
      changelogLabel.appendChild(rootElement);
    } else {
      changelogField.parentNode?.insertBefore(rootElement, changelogField.nextSibling);
    }
    document.dispatchEvent(new CustomEvent("release-deploy-edd-changelog-sync-ready"));
  }, 100);
}

// src/settings/SettingsApp.tsx
import React6 from "react";

// src/settings/TokenField.tsx
import React5 from "react";
var { useState: useState5 } = wp.element;
var { TextControl, Button, Notice } = wp.components;
var TokenField = ({ initialValue, onChange }) => {
  const [value, setValue] = useState5(initialValue);
  const [showPassword, setShowPassword] = useState5(false);
  const [showInstructions, setShowInstructions] = useState5(false);
  const isConstantDefined = window.releaseDeployEDD.contexts.settings?.isConstantDefined || false;
  const ajaxUrl = window.releaseDeployEDD.ajaxUrl;
  const nonce = window.releaseDeployEDD.contexts.settings?.nonce || "";
  const { status, rateLimit, isLoadingRateLimit, validateToken, refreshStatus } = useTokenValidation({
    initialToken: initialValue,
    ajaxUrl,
    nonce,
    isConstantDefined
  });
  const handleChange = (newValue) => {
    setValue(newValue);
    onChange(newValue);
  };
  const handleBlur = () => {
    if (value?.trim()) {
      validateToken(value);
    }
  };
  const handleRefresh = async () => {
    await refreshStatus(value || initialValue);
  };
  const getStatusContent = () => {
    if (status === "checking" || isLoadingRateLimit) {
      return {
        text: getString("token.checking"),
        icon: "release-deploy-edd-icon_loading",
        fullText: getString("token.checking"),
        isClickable: false
      };
    }
    if (status === "valid") {
      let fullText = getString("token.connected");
      if (rateLimit) {
        fullText += ` (${rateLimit.remaining}/${rateLimit.limit} ${getString("token.apiCalls")})`;
      }
      return {
        text: getString("token.connected"),
        icon: "release-deploy-edd-icon_success",
        fullText,
        isClickable: true
      };
    }
    if (status === "invalid") {
      return {
        text: getString("token.invalid"),
        icon: "release-deploy-edd-icon_error",
        fullText: getString("token.invalid"),
        isClickable: false
      };
    }
    return { text: "", icon: "", fullText: "", isClickable: false };
  };
  const statusContent = getStatusContent();
  return /* @__PURE__ */ React5.createElement("div", null, /* @__PURE__ */ React5.createElement("div", { className: "release-deploy-edd-token-field" }, /* @__PURE__ */ React5.createElement(
    TextControl,
    {
      type: showPassword ? "text" : "password",
      value: isConstantDefined ? "" : value,
      onChange: handleChange,
      onBlur: handleBlur,
      placeholder: isConstantDefined ? getString("token.managedViaConstant") : "github_pat...",
      disabled: status === "checking" || isConstantDefined,
      help: isConstantDefined ? getString("token.constantHelp") : getString("token.enterHelp"),
      className: isConstantDefined ? "release-deploy-edd-token-field__input_constant" : ""
    }
  ), !isConstantDefined && /* @__PURE__ */ React5.createElement(
    "button",
    {
      type: "button",
      onClick: () => setShowPassword(!showPassword),
      className: "release-deploy-edd-token-field__toggle",
      "aria-label": showPassword ? getString("token.hide") : getString("token.show")
    },
    /* @__PURE__ */ React5.createElement(
      "span",
      {
        className: `dashicons ${showPassword ? "dashicons-hidden" : "dashicons-visibility"}`
      }
    )
  )), /* @__PURE__ */ React5.createElement(
    "div",
    {
      className: `release-deploy-edd-token-status release-deploy-edd-token-status_${status}${statusContent.isClickable ? " release-deploy-edd-token-status_clickable" : ""}`,
      onClick: statusContent.isClickable ? handleRefresh : void 0,
      title: statusContent.isClickable ? getString("token.refresh") : ""
    },
    statusContent.icon && /* @__PURE__ */ React5.createElement("span", { className: `release-deploy-edd-token-status__icon ${statusContent.icon}` }),
    /* @__PURE__ */ React5.createElement("span", { className: "release-deploy-edd-token-status__text" }, statusContent.fullText)
  ), !isConstantDefined && /* @__PURE__ */ React5.createElement("div", { className: "release-deploy-edd-token-instructions-toggle" }, /* @__PURE__ */ React5.createElement(Button, { variant: "link", onClick: () => setShowInstructions(!showInstructions) }, showInstructions ? "\u25BC" : "\u25B6", " ", getString("token.howToCreate"))), showInstructions && !isConstantDefined && /* @__PURE__ */ React5.createElement(Notice, { status: "info" }, /* @__PURE__ */ React5.createElement("ol", { className: "release-deploy-edd-token-instructions" }, /* @__PURE__ */ React5.createElement("li", null, getString("token.instruction1")), /* @__PURE__ */ React5.createElement("li", null, getString("token.instruction2")), /* @__PURE__ */ React5.createElement("li", null, getString("token.instruction3")), /* @__PURE__ */ React5.createElement("li", null, getString("token.instruction4")), /* @__PURE__ */ React5.createElement("li", null, getString("token.instruction5")), /* @__PURE__ */ React5.createElement("li", null, getString("token.instruction6")))), !isConstantDefined && /* @__PURE__ */ React5.createElement("input", { type: "hidden", name: "edd_settings[edd_release_deploy_token]", value }));
};

// src/settings/SettingsApp.tsx
var { useState: useState6 } = wp.element;
var SettingsApp = () => {
  const [token, setToken] = useState6(window.releaseDeployEDD?.contexts?.settings?.token || "");
  return /* @__PURE__ */ React6.createElement("div", { className: "release-deploy-edd-settings" }, /* @__PURE__ */ React6.createElement(TokenField, { initialValue: token, onChange: setToken }));
};

// src/version-sync/init.tsx
import React8 from "react";

// src/version-sync/VersionSync.tsx
import React7 from "react";
var VersionSync = (_props) => {
  const purchaseUrl = window.releaseDeployEDD?.purchaseUrl || "";
  return /* @__PURE__ */ React7.createElement(
    ProBadge,
    {
      label: getString("sync.autoVersionSync"),
      icon: "dashicons-update",
      text: getString("common.getPro"),
      showWrapper: true,
      renderAsLink: true,
      href: purchaseUrl,
      status: "default",
      openInNewWindow: true
    }
  );
};

// src/version-sync/init.tsx
var { render: render2 } = wp.element;
var initVersionSync = () => {
  const container = document.getElementById("release-deploy-edd-version-sync-free-root");
  if (!container) {
    return;
  }
  const downloadId = parseInt(container.dataset.downloadId || "0", 10);
  const nonce = container.dataset.nonce || "";
  const ajaxUrl = container.dataset.ajaxUrl || window.ajaxurl;
  render2(
    /* @__PURE__ */ React8.createElement(
      VersionSync,
      {
        downloadId,
        currentVersion: "",
        githubVersion: "",
        lastSync: 0,
        nonce,
        ajaxUrl,
        isFeatureAvailable: false
      }
    ),
    container
  );
};
export {
  API_ACTIONS,
  ChangelogSync,
  EDD_SELECTORS,
  FileStatus,
  GITHUB_PROTOCOL,
  GitHubService,
  INTERVALS,
  ProBadge,
  SIZE_UNITS,
  SettingsApp,
  TRANSLATION_FALLBACKS,
  TokenField,
  VersionSync,
  buildGitHubUrl,
  createGitHubService,
  formatSize,
  getContextLabel,
  getErrorMessage,
  getString,
  handleError,
  initChangelogSync,
  initVersionSync,
  injectChangelogSyncUI,
  injectVersionSyncUI,
  parseGitHubUrl,
  useFileInputMonitor,
  useFileValidation,
  useGitHubFiles,
  usePolling,
  useTimeouts,
  useTokenValidation
};
/* v8 ignore next 3 -- @preserve */
