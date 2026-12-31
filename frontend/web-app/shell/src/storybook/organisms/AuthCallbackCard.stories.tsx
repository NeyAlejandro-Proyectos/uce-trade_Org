import type { Meta, StoryObj } from '@storybook/react-vite';
import AuthCallbackCard from '../../components/organisms/AuthCallbackCard';

const meta = {
    title: 'Organisms/AuthCallbackCard',
    component: AuthCallbackCard,
} satisfies Meta<typeof AuthCallbackCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Loading: Story = {
    args: {
        loading: true,
    },
};

export const ErrorState: Story = {
    args: {
        loading: false,
        error: 'Could not start your session. Try again.',
        onRetryLogin: () => {},
    },
};
