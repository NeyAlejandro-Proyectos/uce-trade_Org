// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CatalogFilters from '../components/organisms/CatalogFilters';
import type { CategoryItem } from '../model/catalog';

const CATEGORIES: CategoryItem[] = [
    { id: 'c1', name: 'Design', slug: 'design', iconUrl: null },
    { id: 'c2', name: 'Tutoring', slug: 'tutoring', iconUrl: null },
];

describe('CatalogFilters (UT-29)', () => {
    afterEach(() => {
        cleanup();
    });

    it('renders loading skeletons when categories are loading', () => {
        render(
            <CatalogFilters
                categories={[]}
                categoriesLoading
                selectedCategoryId=""
                onApplyFilters={vi.fn()}
            />,
        );

        expect(screen.getByRole('heading', { name: 'Filters' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Design' })).not.toBeInTheDocument();
    });

    it('allows selecting, toggling, applying, and clearing category filters', () => {
        const onApplyFilters = vi.fn();
        const onClearFilters = vi.fn();

        render(
            <CatalogFilters
                categories={CATEGORIES}
                selectedCategoryId=""
                onApplyFilters={onApplyFilters}
                onClearFilters={onClearFilters}
            />,
        );

        // Disabled future filters are visible
        expect(screen.getByLabelText('Min $')).toBeDisabled();
        expect(screen.getByLabelText('Max $')).toBeDisabled();

        // Select Design and apply
        fireEvent.click(screen.getByRole('button', { name: 'Design' }));
        fireEvent.click(screen.getByRole('button', { name: 'Apply filters' }));
        expect(onApplyFilters).toHaveBeenCalledWith('c1');

        // Toggle Design off -> empty string
        fireEvent.click(screen.getByRole('button', { name: 'Design' }));
        fireEvent.click(screen.getByRole('button', { name: 'Apply filters' }));
        expect(onApplyFilters).toHaveBeenCalledWith('');

        // Select Tutoring then click All, then Clear filters
        fireEvent.click(screen.getByRole('button', { name: 'Tutoring' }));
        fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
        expect(onClearFilters).toHaveBeenCalledTimes(1);

        // Select Tutoring and click All
        fireEvent.click(screen.getByRole('button', { name: 'Tutoring' }));
        fireEvent.click(screen.getByRole('button', { name: 'All' }));
        fireEvent.click(screen.getByRole('button', { name: 'Apply filters' }));
        expect(onApplyFilters).toHaveBeenLastCalledWith('');
    });

    it('falls back to onApplyFilters("") when Clear filters is clicked without onClearFilters', () => {
        const onApplyFilters = vi.fn();

        render(
            <CatalogFilters
                categories={CATEGORIES}
                selectedCategoryId="c1"
                onApplyFilters={onApplyFilters}
            />,
        );

        fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
        expect(onApplyFilters).toHaveBeenCalledWith('');
    });
});
