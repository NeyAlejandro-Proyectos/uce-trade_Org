import { useEffect, useState } from 'react';
import { getSearchSuggest } from '../api/catalogApi';
import type { SearchSuggestionItem } from '../model/catalog';

const MIN_SUGGEST_LENGTH = 2;
const MAX_SUGGEST_LENGTH = 100;
const DEBOUNCE_MS = 140;

// Module-level cache for sub-5ms reuse of previously fetched queries (UT-29).
const suggestCache = new Map<string, SearchSuggestionItem[]>();

export interface UseSearchSuggestResult {
    suggestions: SearchSuggestionItem[];
    loading: boolean;
    error: string | null;
}

export function useSearchSuggest(query: string, enabled = true): UseSearchSuggestResult {
    const trimmed = query.trim();
    const isValidQuery = enabled && trimmed.length >= MIN_SUGGEST_LENGTH && trimmed.length <= MAX_SUGGEST_LENGTH;
    const cacheKey = trimmed.toLowerCase();

    const [state, setState] = useState<{
        resolvedKey: string;
        suggestions: SearchSuggestionItem[];
        loading: boolean;
        error: string | null;
    }>({
        resolvedKey: '',
        suggestions: [],
        loading: false,
        error: null,
    });

    useEffect(() => {
        if (!isValidQuery) {
            return;
        }

        if (suggestCache.has(cacheKey)) {
            return;
        }

        const controller = new AbortController();
        const timerId = window.setTimeout(() => {
            setState((prev) => ({
                ...prev,
                resolvedKey: cacheKey,
                loading: true,
                error: null,
            }));

            getSearchSuggest(trimmed, controller.signal)
                .then((response) => {
                    if (controller.signal.aborted) return;
                    suggestCache.set(cacheKey, response.suggestions);
                    setState({
                        resolvedKey: cacheKey,
                        suggestions: response.suggestions,
                        loading: false,
                        error: null,
                    });
                })
                .catch((err: unknown) => {
                    if (controller.signal.aborted) return;
                    if (err instanceof DOMException && err.name === 'AbortError') return;
                    const message =
                        err instanceof Error && err.message && !err.message.includes('Failed to fetch')
                            ? err.message
                            : 'Could not load suggestions.';
                    setState({
                        resolvedKey: cacheKey,
                        suggestions: [],
                        loading: false,
                        error: message,
                    });
                });
        }, DEBOUNCE_MS);

        return () => {
            window.clearTimeout(timerId);
            controller.abort();
        };
    }, [cacheKey, isValidQuery, trimmed]);

    if (!isValidQuery) {
        return { suggestions: [], loading: false, error: null };
    }

    const cached = suggestCache.get(cacheKey);
    if (cached !== undefined) {
        return { suggestions: cached, loading: false, error: null };
    }

    if (state.resolvedKey !== cacheKey) {
        return { suggestions: [], loading: true, error: null };
    }

    return {
        suggestions: state.suggestions,
        loading: state.loading,
        error: state.error,
    };
}
