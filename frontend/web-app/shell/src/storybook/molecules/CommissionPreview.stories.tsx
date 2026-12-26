import type { Meta, StoryObj } from '@storybook/react-vite';
import CommissionPreview from '../../components/molecules/CommissionPreview';
import { calculateCommissionPreview } from '../../model/venture';

const meta = {
    title: 'Molecules/CommissionPreview',
    component: CommissionPreview,
} satisfies Meta<typeof CommissionPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard10Percent: Story = {
    args: {
        preview: calculateCommissionPreview(30, 10),
    },
};

export const Custom12Point5Percent: Story = {
    args: {
        preview: calculateCommissionPreview(80, 12.5),
    },
};

export const FallbackOfflineRate: Story = {
    args: {
        preview: calculateCommissionPreview(45, 10),
        isFallbackRate: true,
    },
};
