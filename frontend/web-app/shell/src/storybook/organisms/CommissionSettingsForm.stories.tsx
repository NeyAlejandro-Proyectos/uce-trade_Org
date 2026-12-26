import type { Meta, StoryObj } from '@storybook/react-vite';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import CommissionSettingsForm from '../../components/organisms/CommissionSettingsForm';
import {
    commissionSettingsSchema,
    type CommissionSettingsFormValues,
} from '../../model/commissionSettings';

const meta = { title: 'Organisms/CommissionSettingsForm' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function CommissionSettingsFormDemo({
    initialPct = 10,
    isSaving = false,
    saved = false,
}: {
    initialPct?: number;
    isSaving?: boolean;
    saved?: boolean;
}) {
    const form = useForm<CommissionSettingsFormValues>({
        resolver: zodResolver(commissionSettingsSchema),
        defaultValues: { commissionPercentage: String(initialPct) },
    });

    return (
        <CommissionSettingsForm
            settings={{
                commissionPercentage: initialPct,
                updatedAt: '2026-12-15T15:00:00Z',
            }}
            form={form}
            onSubmit={form.handleSubmit(() => {})}
            isSaving={isSaving}
            saved={saved}
        />
    );
}

export const Default: Story = {
    render: () => <CommissionSettingsFormDemo initialPct={10} />,
};

export const Saving: Story = {
    render: () => <CommissionSettingsFormDemo initialPct={12.5} isSaving />,
};

export const SavedConfirmation: Story = {
    render: () => <CommissionSettingsFormDemo initialPct={12.5} saved />,
};
