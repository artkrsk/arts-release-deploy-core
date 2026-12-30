import { useEffect, useRef, useState } from 'react';
import { GitHubService } from '../services';
import { getString } from '../utils';
/**
 * Custom hook for GitHub file validation
 * Separates business logic from FileStatus UI component
 *
 * @param config - Configuration object
 * @returns File validation state and functions
 */
export function useFileValidation({ fileUrl, ajaxUrl, nonce, gitHubService = GitHubService }) {
    const [status, setStatus] = useState('idle');
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [errorCode, setErrorCode] = useState(null);
    const abortControllerRef = useRef(null);
    const isMountedRef = useRef(true);
    /** Test a GitHub file */
    const testFile = async (urlToTest) => {
        const url = urlToTest || fileUrl;
        // Abort any previous test
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        // Create new abort controller for this test
        const abortController = new AbortController();
        abortControllerRef.current = abortController;
        if (isMountedRef.current) {
            setStatus('testing');
            setError(null);
            setErrorCode(null);
        }
        try {
            const testResult = await gitHubService.testFile(ajaxUrl, nonce, url, abortController.signal);
            if (abortController.signal.aborted) {
                return;
            }
            if (isMountedRef.current) {
                setStatus('ready');
                setResult(testResult);
            }
        }
        catch (e) {
            if (e.name === 'AbortError') {
                return;
            }
            // Only set error state if not aborted and still mounted
            if (!abortController.signal.aborted && isMountedRef.current) {
                setStatus('error');
                // Simplify error messages
                let errorMessage = e instanceof Error ? e.message : getString('file.networkError');
                // Simplify common error patterns
                if (errorMessage.includes('not found in repository')) {
                    errorMessage = 'Release not found';
                }
                else if (errorMessage.includes('Repository not found')) {
                    errorMessage = 'Repository not found';
                }
                else if (errorMessage.includes('Asset not found')) {
                    errorMessage = 'File not found';
                }
                else if (errorMessage.includes('&quot;') || errorMessage.includes('&amp;')) {
                    // Decode HTML entities if present. A textarea holds only text, so markup in the message
                    // stays text: it creates no element and runs nothing
                    const textarea = document.createElement('textarea');
                    textarea.innerHTML = errorMessage;
                    errorMessage = textarea.value;
                    // Still simplify if it's about not found
                    if (errorMessage.includes('not found in repository')) {
                        errorMessage = 'Release not found';
                    }
                    else if (errorMessage.includes('Repository not found')) {
                        errorMessage = 'Repository not found';
                    }
                    else if (errorMessage.includes('Asset not found')) {
                        errorMessage = 'File not found';
                    }
                }
                setError(errorMessage);
                setErrorCode(e?.code || null);
            }
        }
        finally {
            // Clear the ref if this was the current controller
            if (abortControllerRef.current === abortController) {
                abortControllerRef.current = null;
            }
        }
    };
    // Cleanup on unmount
    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
            // Abort any in-progress test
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
