import type { Meta, StoryObj } from '@storybook/react-vite';
import TextInput from '../../components/atoms/TextInput';

const meta = { title: 'Atoms/TextInput', component: TextInput } satisfies Meta<typeof TextInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { label: 'Email', placeholder: 'name@uce.edu.ec' } };
export const WithError: Story = {
    args: { label: 'Email', error: true, helperText: 'Only @uce.edu.ec emails are allowed' },
};