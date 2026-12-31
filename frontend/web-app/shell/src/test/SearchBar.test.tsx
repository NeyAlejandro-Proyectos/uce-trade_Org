// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { useState } from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as catalogApi from '../api/catalogApi';
import SearchBar from '../components/molecules/SearchBar';
import { resetSuggestCache } from '../hooks/useSearchSuggest';
import type { SearchSuggestionItem } from '../model/catalog';

const SUGGESTIONS: SearchSuggestionItem[] = [
    { id: 's1', title: 'Calculus Tutoring', categoryName: 'Tutoring', price: 12 },
    { id: 's2', title: 'Logo Design', categoryName: 'Design', price: 25 },
];

function ControlledSearchBar(props: {
    initialValue?: string;
    onSearch: (q: string) => void;
    onSelectSuggestion?: (s: SearchSuggestionItem) => void;
}) {
    const [value, setValue] = useState(props.initialValue ?? '');
    return (
        <SearchBar
            value={value}
            onChange={setValue}
            onSearch={props.onSearch}
            onSelectSuggestion={props.onSelectSuggestion}
        />
    );
}

describe('SearchBar (UT-29)', () => {
    beforeEach(() => {
        resetSuggestCache();
    });

    afterEach(() => {
        cleanup();
        resetSuggestCache();
        vi.restoreAllMocks();
    });

    it('keeps dropdown closed for 1 letter and opens accessible listbox for 2+ letters', async () => {
        const spy = vi.spyOn(catalogApi, 'getSearchSuggest').mockResolvedValue({
            query: 'ca',
            suggestions: SUGGESTIONS,
        });
        const onSearch = vi.fn();

        render(<ControlledSearchBar onSearch={onSearch} />);

        const input = screen.getByRole('combobox', { name: 'Search student ventures' });
        expect(input).toHaveAttribute('aria-autocomplete', 'list');
        expect(input).toHaveAttribute('aria-expanded', 'false');
        expect(input).toHaveAttribute('aria-controls');

        // 1 letter: should NOT call suggest API or open listbox
        fireEvent.change(input, { target: { value: 'c' } });
        expect(input).toHaveAttribute('aria-expanded', 'false');
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
        expect(spy).not.toHaveBeenCalled();

        // 2 letters: opens listbox with linked aria-controls
        fireEvent.change(input, { target: { value: 'ca' } });
        expect(input).toHaveAttribute('aria-expanded', 'true');

        const listbox = await screen.findByRole('listbox');
        expect(listbox.id).toBe(input.getAttribute('aria-controls'));

        const options = await screen.findAllByRole('option');
        expect(options).toHaveLength(2);
        expect(options[0]).toHaveAttribute('aria-selected', 'false');
        expect(options[1]).toHaveAttribute('aria-selected', 'false');

        // Keyboard ArrowDown / ArrowUp update aria-activedescendant and aria-selected
        fireEvent.keyDown(input, { key: 'ArrowDown' });
        expect(input).toHaveAttribute('aria-activedescendant', options[0].id);
        expect(options[0]).toHaveAttribute('aria-selected', 'true');

        fireEvent.keyDown(input, { key: 'ArrowDown' });
        expect(input).toHaveAttribute('aria-activedescendant', options[1].id);
        expect(options[1]).toHaveAttribute('aria-selected', 'true');

        fireEvent.keyDown(input, { key: 'ArrowUp' });
        expect(input).toHaveAttribute('aria-activedescendant', options[0].id);

        // Escape closes dropdown and clears aria-activedescendant
        fireEvent.keyDown(input, { key: 'Escape' });
        expect(input).toHaveAttribute('aria-expanded', 'false');
        expect(input).not.toHaveAttribute('aria-activedescendant');
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

        // Refocus with 2+ chars reopens and Enter selects highlighted option
        fireEvent.focus(input);
        const reopenedOptions = await screen.findAllByRole('option');
        fireEvent.keyDown(input, { key: 'ArrowUp' });
        expect(input).toHaveAttribute('aria-activedescendant', reopenedOptions[1].id);
        fireEvent.keyDown(input, { key: 'Enter' });

        expect(onSearch).toHaveBeenCalledWith('Logo Design');
        expect(input).toHaveValue('Logo Design');
    });

    it('closes dropdown silently without error message when suggest returns 429 or network error', async () => {
        vi.spyOn(catalogApi, 'getSearchSuggest').mockRejectedValueOnce(
            new Error('Too Many Requests'),
        );

        render(<ControlledSearchBar onSearch={vi.fn()} />);

        const input = screen.getByRole('combobox', { name: 'Search student ventures' });
        fireEvent.change(input, { target: { value: 'tu' } });

        await waitFor(() => expect(input).toHaveAttribute('aria-expanded', 'false'));
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
        expect(screen.queryByText(/Too Many Requests/i)).not.toBeInTheDocument();
        expect(screen.queryByText(/No suggestions found/i)).not.toBeInTheDocument();
    });

    it('shows empty message when no suggestions match and closes on outside click or submit', async () => {
        vi.spyOn(catalogApi, 'getSearchSuggest').mockResolvedValueOnce({
            query: 'zz',
            suggestions: [],
        });
        const onSearch = vi.fn();

        render(
            <div>
                <div data-testid="outside">Outside</div>
                <ControlledSearchBar onSearch={onSearch} />
            </div>,
        );

        const input = screen.getByRole('combobox', { name: 'Search student ventures' });
        fireEvent.change(input, { target: { value: 'zz' } });

        expect(await screen.findByText(/No suggestions found for/)).toBeInTheDocument();

        fireEvent.mouseDown(screen.getByTestId('outside'));
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

        fireEvent.submit(screen.getByRole('search'));
        expect(onSearch).toHaveBeenCalledWith('zz');
    });

    it('calls onSelectSuggestion when clicking an option', async () => {
        vi.spyOn(catalogApi, 'getSearchSuggest').mockResolvedValueOnce({
            query: 'tu',
            suggestions: SUGGESTIONS,
        });
        const onSelectSuggestion = vi.fn();

        render(<ControlledSearchBar onSearch={vi.fn()} onSelectSuggestion={onSelectSuggestion} />);

        const input = screen.getByRole('combobox', { name: 'Search student ventures' });
        fireEvent.change(input, { target: { value: 'tu' } });

        const option = await screen.findByRole('option', { name: /Calculus Tutoring/i });
        fireEvent.click(option);

        expect(onSelectSuggestion).toHaveBeenCalledWith(SUGGESTIONS[0]);
    });
});
