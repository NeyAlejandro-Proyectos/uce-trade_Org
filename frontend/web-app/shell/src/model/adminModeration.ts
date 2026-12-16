import { z } from 'zod';

export type ModerationDecision = 'APPROVED' | 'REJECTED';

export interface PendingVenture {
    id: string;
    title: string;
    description: string;
    category: string;
    price: number;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    studentName?: string | null;
    studentEmail?: string | null;
    createdAt?: string | null;
}

export const moderationReasonSchema = z.object({
    reason: z
        .string()
        .trim()
        .max(500, 'Rejection reason must have at most 500 characters'),
});

export type ModerationReasonValues = z.infer<typeof moderationReasonSchema>;

export function formatVenturePrice(price: number): string {
    const safe = Number.isFinite(price) && price >= 0 ? price : 0;
    return `$${safe.toFixed(2)}`;
}
