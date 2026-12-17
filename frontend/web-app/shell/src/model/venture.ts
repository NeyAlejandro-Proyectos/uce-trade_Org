import { z } from 'zod';

export type VentureStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface VentureCategory {
    id: string;
    name: string;
    slug: string;
}

export interface Venture {
    id: string;
    studentId?: string;
    categoryId: string;
    category: string;
    title: string;
    description: string;
    price: number;
    appliedCommissionPct: number;
    estimatedNetEarnings: number;
    status: VentureStatus;
    rejectionReason?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
}

export interface CommissionPreviewResult {
    price: number;
    commissionPct: number;
    commissionAmount: number;
    netEarnings: number;
}

// Documented default commission percentage when server rate is unavailable (API Spec §3.2, FR-37).
export const DEFAULT_COMMISSION_PCT = 10;

// Deterministic UUID categories aligned with VentureRequest (@NotNull UUID categoryId)
// and API Specification §3.2 example UUID until a dedicated /api/v1/categories table/endpoint is added.
export const VENTURE_CATEGORIES: VentureCategory[] = [
    { id: '3c99a12b-44d1-4e8a-9123-abcdef123456', name: 'Design', slug: 'design' },
    { id: '4d88b23c-55e2-4f9b-8234-bcdef1234567', name: 'Software & Tech', slug: 'software-tech' },
    { id: '5e77c34d-66f3-4a0c-9345-cdef12345678', name: 'Academic Tutoring', slug: 'academic-tutoring' },
    { id: '6f66d45e-7704-4b1d-a456-def123456789', name: 'Photography & Video', slug: 'photography-video' },
    { id: '7055e56f-8815-4c2e-b567-ef1234567890', name: 'Marketing & Writing', slug: 'marketing-writing' },
    { id: '8144f670-9926-4d3f-c678-f12345678901', name: 'Other Services', slug: 'other-services' },
];

export function getCategoryNameById(categoryId?: string | null): string {
    if (!categoryId) return 'Other Services';
    const match = VENTURE_CATEGORIES.find((cat) => cat.id.toLowerCase() === categoryId.toLowerCase());
    return match ? match.name : 'Other Services';
}

export const ventureSchema = z.object({
    title: z
        .string()
        .trim()
        .min(3, 'Title must have at least 3 characters')
        .max(150, 'Title must not exceed 150 characters'),
    categoryId: z
        .string()
        .trim()
        .uuid('Select a valid category'),
    price: z
        .string()
        .trim()
        .min(1, 'Price is required')
        .refine((v) => /^-?\d+(\.\d{1,2})?$/.test(v), 'Price must have at most 2 decimal places')
        .refine((v) => Number(v) >= 0.01, 'Price must be greater than 0')
        .refine((v) => Number(v) <= 99999.99, 'Price must not exceed 99999.99'),
    description: z
        .string()
        .trim()
        .min(10, 'Description must have at least 10 characters')
        .max(5000, 'Description must not exceed 5000 characters'),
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
