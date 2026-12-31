import { useEffect, useState } from 'react';
import { getSearchSuggest } from '../api/catalogApi';
import type { SearchSuggestionItem } from '../model/catalog';

const MIN_SUGGEST_LENGTH = 2;
const MAX_SUGGEST_LENGTH = 100;
const DEBOUNCE_MS = 140;

// Module-level cache for sub-5ms reuse of previously fetched queries (UT-29).
const suggestCache = new Map<string, SearchSuggestionItem[]>();

export function resetSuggestCache(): void {
    suggestCache.clear();
}

export interface UseSearchSuggestResult {
    suggestions: SearchSuggestionItem[];
    loading: boolean;
    failed: boolean;
}

// Fetches predictive search suggestions with debounce, AbortController, and cache (UT-29).
// Network, 5xx, and 429 failures resolve silently with `failed: true` so the dropdown closes without UI errors.
export function useSearchSuggest(query: string, enabled = true): UseSearchSuggestResult {
    const trimmed = query.trim();
    const isValidQuery = enabled && trimmed.length >= MIN_SUGGEST_LENGTH && trimmed.length <= MAX_SUGGEST_LENGTH;
    const cacheKey = trimmed.toLowerCase();

    const [state, setState] = useState<{
        resolvedKey: string;
        suggestions: SearchSuggestionItem[];
        loading: boolean;
        failed: boolean;
    }>({
        resolvedKey: '',
        suggestions: [],
        loading: false,
        failed: false,
    });

    useEffect(() => {
        if (!isValidQuery || suggestCache.has(cacheKey)) {
            return;
        }

        const controller = new AbortController();
        const timerId = window.setTimeout(() => {
            setState({
                resolvedKey: cacheKey,
                suggestions: [],
                loading: true,
                failed: false,
            });

            const loadSuggestions = async () => {
                try {
                    const response = await getSearchSuggest(trimmed, controller.signal);
                    if (controller.signal.aborted) return;
                    suggestCache.set(cacheKey, response.suggestions);
                    setState({
                        resolvedKey: cacheKey,
                        suggestions: response.suggestions,
                        loading: false,
                        failed: false,
                    });
                } catch (err: unknown) {
                    if (controller.signal.aborted) return;
                    if (err instanceof Error && err.name === 'AbortError') return;
                    if (err instanceof DOMException && err.name === 'AbortError') return;
                    setState({
                        resolvedKey: cacheKey,
                        suggestions: [],
                        loading: false,
                        failed: true,
                    });
                }
            };

            void loadSuggestions();
        }, DEBOUNCE_MS);

        return () => {
            window.clearTimeout(timerId);
            controller.abort();
        };
    }, [cacheKey, isValidQuery, trimmed]);

    if (!isValidQuery) {
        return { suggestions: [], loading: false, failed: false };
    }

    const cached = suggestCache.get(cacheKey);
    if (cached !== undefined) {
        return { suggestions: cached, loading: false, failed: false };
    }

    if (state.resolvedKey !== cacheKey) {
        return { suggestions: [], loading: true, failed: false };
    }

    return {
        suggestions: state.suggestions,
        loading: state.loading,
        failed: state.failed,
    };
}
