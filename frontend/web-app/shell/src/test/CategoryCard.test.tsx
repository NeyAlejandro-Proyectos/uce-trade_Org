// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CategoryCard from '../components/molecules/CategoryCard';
import type { CategoryItem } from '../model/catalog';

describe('CategoryCard (UT-27)', () => {
    afterEach(() => {
        cleanup();
    });

    it('renders category name and invokes onClick when clicked', () => {
        const category: CategoryItem = {
            id: 'c1',
            name: 'Design',
            slug: 'design',
            iconUrl: null,
        };
        const onClick = vi.fn();

        render(<CategoryCard category={category} onClick={onClick} />);

        const button = screen.getByRole('button', { name: 'Design' });
        fireEvent.click(button);

        expect(onClick).toHaveBeenCalledTimes(1);
        expect(onClick).toHaveBeenCalledWith(category);
    });

    it('renders without button role when onClick is not provided', () => {
        render(
            <CategoryCard
                category={{ id: 'c2', name: 'Food', slug: 'food', iconUrl: null }}
            />,
        );

        expect(screen.getByText('Food')).toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('renders category icon image and falls back to vector icon on image error', () => {
        const category: CategoryItem = {
            id: 'c3',
            name: 'Software',
            slug: 'software-tech',
            iconUrl: 'https://cdn.example.com/software.png',
        };

        render(<CategoryCard category={category} />);

        const image = screen.getByRole('img', { name: 'Software' });
        expect(image).toHaveAttribute('src', 'https://cdn.example.com/software.png');

        fireEvent.error(image);
        expect(screen.queryByRole('img', { name: 'Software' })).not.toBeInTheDocument();
        expect(screen.getByText('Software')).toBeInTheDocument();
    });

    it('supports fallback icons for all known and unknown slugs', () => {
        const slugs = [
            'academic-tutoring',
            'photography-video',
            'marketing-writing',
            'food-drinks',
            'crafts',
            'other-services',
            'unknown-slug',
        ];

        for (const slug of slugs) {
            render(
                <CategoryCard
                    category={{ id: slug, name: `Cat ${slug}`, slug, iconUrl: null }}
                />,
            );
            expect(screen.getByText(`Cat ${slug}`)).toBeInTheDocument();
        }
    });
});
