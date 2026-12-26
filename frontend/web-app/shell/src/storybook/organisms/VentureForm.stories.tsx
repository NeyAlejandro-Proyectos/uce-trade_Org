import type { Meta, StoryObj } from '@storybook/react-vite';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import VentureForm from '../../components/organisms/VentureForm';
import {
    calculateCommissionPreview,
    parsePriceInput,
    VENTURE_CATEGORIES,
    ventureSchema,
    type VentureFormValues,
} from '../../model/venture';

const meta = { title: 'Organisms/VentureForm' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function VentureFormDemo({
    mode,
    defaultValues,
    isSaving = false,
}: {
    mode: 'create' | 'edit';
    defaultValues: VentureFormValues;
    isSaving?: boolean;
}) {
    const form = useForm<VentureFormValues>({
        resolver: zodResolver(ventureSchema),
        defaultValues,
    });
    const price = parsePriceInput(form.watch('price'));
    const preview = calculateCommissionPreview(price, 10);

    return (
        <VentureForm
            mode={mode}
            form={form}
            categories={VENTURE_CATEGORIES}
            commissionPreview={preview}
            isSaving={isSaving}
            onSubmit={form.handleSubmit(() => {})}
            onCancel={() => form.reset()}
        />
    );
}

export const CreateNew: Story = {
    render: () => (
        <VentureFormDemo
            mode="create"
            defaultValues={{
                title: '',
                categoryId: VENTURE_CATEGORIES[0].id,
                price: '30.00',
                description: '',
            }}
        />
    ),
};

export const EditExisting: Story = {
    render: () => (
        <VentureFormDemo
            mode="edit"
            defaultValues={{
                title: 'Custom Brand Identity & Logo Pack',
                categoryId: VENTURE_CATEGORIES[0].id,
                price: '30.00',
                description: 'Logo design, institutional color palette, and social media kit for small businesses.',
            }}
        />
    ),
};

export const SavingState: Story = {
    render: () => (
        <VentureFormDemo
            mode="create"
            isSaving
            defaultValues={{
                title: 'Calculus & Linear Algebra Tutoring',
                categoryId: VENTURE_CATEGORIES[2].id,
                price: '15.00',
                description: 'Personalized 90-minute tutoring sessions with practice exercises and exam prep.',
            }}
        />
    ),
};
