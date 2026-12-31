// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import VentureCard from '../components/molecules/VentureCard';
import type { FeaturedVentureItem } from '../model/catalog';

const BASE_VENTURE: FeaturedVentureItem = {
    id: 'v1',
    title: 'Calculus Tutoring',
    categoryName: 'Tutoring',
    price: 12.5,
    averageRating: 4.5,
    thumbnailUrl: 'https://cdn.example.com/calculus.jpg',
    status: 'APPROVED',
};

describe('VentureCard (UT-27)', () => {
    afterEach(() => {
        cleanup();
    });

    it('renders venture details, rating, formatted price, and thumbnail', () => {
        render(<VentureCard venture={BASE_VENTURE} />);

        expect(screen.getByText('Calculus Tutoring')).toBeInTheDocument();
        expect(screen.getByText('Tutoring')).toBeInTheDocument();
        expect(screen.getByText('$12.50')).toBeInTheDocument();
        expect(screen.getByText('4.5')).toBeInTheDocument();
        expect(screen.getByRole('img', { name: 'Calculus Tutoring' })).toHaveAttribute(
            'src',
            'https://cdn.example.com/calculus.jpg',
        );
    });

    it('falls back when thumbnail fails to load and handles missing rating or invalid price', () => {
        const venture: FeaturedVentureItem = {
            ...BASE_VENTURE,
            id: 'v2',
            averageRating: null,
            price: Number.NaN,
        };

        render(<VentureCard venture={venture} />);

        const image = screen.getByRole('img', { name: 'Calculus Tutoring' });
        fireEvent.error(image);

        expect(screen.queryByRole('img', { name: 'Calculus Tutoring' })).not.toBeInTheDocument();
        expect(screen.getByText('No ratings yet')).toBeInTheDocument();
        expect(screen.getByText('$0.00')).toBeInTheDocument();
    });

    it('calls onClick when card is interactive', () => {
        const onClick = vi.fn();
        render(<VentureCard venture={{ ...BASE_VENTURE, thumbnailUrl: null }} onClick={onClick} />);

        fireEvent.click(screen.getByRole('button', { name: /Calculus Tutoring/i }));

        expect(onClick).toHaveBeenCalledTimes(1);
        expect(onClick).toHaveBeenCalledWith(expect.objectContaining({ id: 'v1' }));
    });
});
