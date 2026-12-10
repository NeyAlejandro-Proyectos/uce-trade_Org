import type { Meta, StoryObj } from '@storybook/react-vite';
import LoginForm from '../../components/organisms/LoginForm';

const meta = { title: 'Organisms/LoginForm', component: LoginForm } satisfies Meta<typeof LoginForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithSessionError: Story = {
    args: { sessionError: 'Could not start your session. Try again.' },
};