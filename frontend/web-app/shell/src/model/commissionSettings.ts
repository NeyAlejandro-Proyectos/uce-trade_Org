import { z } from 'zod';

export interface CommissionSettings {
    commissionPercentage: number;
    updatedAt?: string | null;
}

export const commissionSettingsSchema = z.object({
    commissionPercentage: z
        .string()
        .trim()
        .min(1, 'Commission percentage is required')
        .refine((v) => /^-?\d+(\.\d{1,2})?$/.test(v), 'Enter a valid percentage with up to 2 decimals')
        .refine((v) => {
            const n = Number(v);
            return Number.isFinite(n) && n >= 0 && n <= 100;
        }, 'Commission percentage must be between 0 and 100'),
});

export type CommissionSettingsFormValues = z.infer<typeof commissionSettingsSchema>;

export function formatCommissionPct(value: number): string {
    const safe = Number.isFinite(value) ? value : 0;
    return `${Number(safe.toFixed(2))}%`;
}
