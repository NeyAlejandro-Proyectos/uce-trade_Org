import type { Meta, StoryObj } from '@storybook/react-vite';
import VentureStatusBadge from '../../components/atoms/VentureStatusBadge';

const meta = {
    title: 'Atoms/VentureStatusBadge',
    component: VentureStatusBadge,
} satisfies Meta<typeof VentureStatusBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Pending: Story = {
    args: { status: 'PENDING' },
};

export const Approved: Story = {
    args: { status: 'APPROVED' },
};

export const Rejected: Story = {
    args: { status: 'REJECTED' },
};
