import { z } from 'zod';

export type VentureStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface VentureCategory {
    id: string;
    name: string;
    slug?: string;
}

export interface Venture {
    id: string;
    studentId?: string;
    title: string;
    description: string;
    category: string;
    categoryId?: string | null;
    price: number;
    appliedCommissionPct: number;
    estimatedNetEarnings: number;
    status: VentureStatus;
    createdAt?: string | null;
    updatedAt?: string | null;
}

export interface CommissionPreviewResult {
    price: number;
    commissionPct: number;
    commissionAmount: number;
    netEarnings: number;
}

// Documented default commission percentage when custom config is not set yet (API Spec §3.2, US-05).
export const DEFAULT_COMMISSION_PCT = 10;

// Standard UCE Trade categories used when GET /api/v1/categories is not seeded or unreachable.
export const FALLBACK_VENTURE_CATEGORIES: VentureCategory[] = [
    { id: 'design', name: 'Design', slug: 'design' },
    { id: 'development', name: 'Software & Tech', slug: 'software-tech' },
    { id: 'tutoring', name: 'Academic Tutoring', slug: 'academic-tutoring' },
    { id: 'media', name: 'Photography & Video', slug: 'photography-video' },
    { id: 'marketing', name: 'Marketing & Writing', slug: 'marketing-writing' },
    { id: 'other', name: 'Other Services', slug: 'other-services' },
];

export const ventureSchema = z.object({
    title: z
        .string()
        .trim()
        .min(3, 'Title must have at least 3 characters')
        .max(150, 'Title must have at most 150 characters'),
    category: z
        .string()
        .trim()
        .min(1, 'Category is required')
        .max(100, 'Category must have at most 100 characters'),
    price: z
        .string()
        .trim()
        .min(1, 'Price is required')
        .refine((v) => /^-?\d+(\.\d{1,2})?$/.test(v), 'Enter a valid price with up to 2 decimals')
        .refine((v) => Number(v) > 0, 'Price must be greater than 0'),
    description: z
        .string()
        .trim()
        .min(10, 'Description must have at least 10 characters')
        .max(1000, 'Description must have at most 1000 characters'),
});

export type VentureFormValues = z.infer<typeof ventureSchema>;

export function parsePriceInput(raw: string | undefined): number {
    if (!raw) return 0;
    const parsed = Number(raw.trim());
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

// Live commission & net earnings calculation before submission (FR-37, US-05 AC2).
export function calculateCommissionPreview(price: number, commissionPct: number): CommissionPreviewResult {
    const safePrice = Number.isFinite(price) && price > 0 ? Math.round(price * 100) / 100 : 0;
    const safePct =
        Number.isFinite(commissionPct) && commissionPct >= 0
            ? Math.min(100, Math.round(commissionPct * 100) / 100)
            : DEFAULT_COMMISSION_PCT;
    const commissionAmount = Math.round(safePrice * (safePct / 100) * 100) / 100;
    const netEarnings = Math.max(0, Math.round((safePrice - commissionAmount) * 100) / 100);

    return {
        price: safePrice,
        commissionPct: safePct,
        commissionAmount,
        netEarnings,
    };
}

export function formatUsd(amount: number): string {
    return `$${amount.toFixed(2)}`;
}
