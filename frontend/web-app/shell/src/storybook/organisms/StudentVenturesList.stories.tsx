import type { Meta, StoryObj } from '@storybook/react-vite';
import DeleteVentureDialog from '../../components/organisms/DeleteVentureDialog';
import StudentVenturesList from '../../components/organisms/StudentVenturesList';
import type { Venture } from '../../model/venture';

const meta = { title: 'Organisms/StudentVenturesList' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const sampleVentures: Venture[] = [
    {
        id: 'v-1',
        title: 'Custom Brand Identity & Logo Pack',
        description: 'Logo design, color palette, and social media kit for student startups.',
        category: 'Design',
        price: 30,
        appliedCommissionPct: 10,
        estimatedNetEarnings: 27,
        status: 'PENDING',
    },
    {
        id: 'v-2',
        title: 'Full-Stack React & Spring Boot Mentoring',
        description: 'One-on-one code review and architecture mentoring sessions for university projects.',
        category: 'Software & Tech',
        price: 25,
        appliedCommissionPct: 10,
        estimatedNetEarnings: 22.5,
        status: 'APPROVED',
    },
    {
        id: 'v-3',
        title: 'Event Photography Session',
        description: 'Two-hour campus event photography with edited digital delivery.',
        category: 'Photography & Video',
        price: 50,
        appliedCommissionPct: 10,
        estimatedNetEarnings: 45,
        status: 'REJECTED',
    },
];

export const WithVentures: Story = {
    render: () => (
        <StudentVenturesList
            ventures={sampleVentures}
            onCreate={() => {}}
            onEdit={() => {}}
            onDelete={() => {}}
        />
    ),
};

export const EmptyState: Story = {
    render: () => <StudentVenturesList ventures={[]} onCreate={() => {}} onEdit={() => {}} onDelete={() => {}} />,
};

export const DeleteConfirmation: Story = {
    render: () => (
        <DeleteVentureDialog
            venture={sampleVentures[0]}
            isDeleting={false}
            onCancel={() => {}}
            onConfirm={() => {}}
        />
    ),
};
