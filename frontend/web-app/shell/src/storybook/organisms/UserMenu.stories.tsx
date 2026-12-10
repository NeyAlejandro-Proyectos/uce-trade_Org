import type { Meta, StoryObj } from '@storybook/react-vite';
import UserMenu from '../../components/organisms/UserMenu';

const meta = { title: 'Organisms/UserMenu', component: UserMenu } satisfies Meta<typeof UserMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Student: Story = {
    args: {
        user: { id: '00000000-0000-0000-0000-000000000001', email: 'student@uce.edu.ec', fullName: 'Demo Student', role: 'UCE_STUDENT' },
        onLogout: () => {},
        onOpenProfile: () => {},
    },
};

export const LoggingOut: Story = {
    args: {
        user: { id: '00000000-0000-0000-0000-000000000002', email: 'client@gmail.com', fullName: 'Demo Client', role: 'UCE_CLIENT' },
        onLogout: () => {},
        loggingOut: true,
    },
};
