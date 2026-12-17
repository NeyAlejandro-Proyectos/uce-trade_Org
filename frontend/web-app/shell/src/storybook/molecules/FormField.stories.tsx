import type { Meta, StoryObj } from '@storybook/react-vite';
import { useForm } from 'react-hook-form';
import FormField from '../../components/molecules/FormField';

const meta = { title: 'Molecules/FormField' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function DefaultFormFieldDemo() {
    const form = useForm<{ email: string }>();
    return (
        <FormField
            form={form}
            name="email"
            label="Email"
            placeholder="name@uce.edu.ec"
            hint="Use your @uce.edu.ec email to get the Student role"
        />
    );
}

function MultilineFormFieldDemo() {
    const form = useForm<{ bio: string }>();
    return (
        <FormField
            form={form}
            name="bio"
            label="About me"
            multiline
            rows={3}
            hint="Shown on your venture pages"
        />
    );
}

export const Default: Story = {
    render: () => <DefaultFormFieldDemo />,
};

export const Multiline: Story = {
    render: () => <MultilineFormFieldDemo />,
};