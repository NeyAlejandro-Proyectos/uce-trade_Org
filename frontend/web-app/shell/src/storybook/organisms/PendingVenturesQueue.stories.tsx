import type { Meta, StoryObj } from '@storybook/react-vite';
import ModerationDecisionDialog from '../../components/organisms/ModerationDecisionDialog';
import PendingVenturesQueue from '../../components/organisms/PendingVenturesQueue';
import type { PendingVenture } from '../../model/adminModeration';

const meta = { title: 'Organisms/PendingVenturesQueue' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const samplePending: PendingVenture[] = [
    {
        id: 'p-1',
        title: 'Custom Brand Identity & Logo Pack',
        description: 'Logo design, color palette, and social media kit for small campus ventures.',
        category: 'Design',
        price: 30,
        status: 'PENDING',
        studentName: 'Sofía Andrade',
        studentEmail: 'sandrade@uce.edu.ec',
    },
    {
        id: 'p-2',
        title: 'Linear Algebra Exam Prep Tutoring',
        description: 'Two-hour guided problem solving session with study notes included.',
        category: 'Academic Tutoring',
        price: 15,
        status: 'PENDING',
        studentName: 'Mateo Herrera',
        studentEmail: 'mherrera@uce.edu.ec',
    },
];

export const WithPendingVentures: Story = {
    render: () => (
        <PendingVenturesQueue ventures={samplePending} onApprove={() => {}} onReject={() => {}} />
    ),
};

export const EmptyQueue: Story = {
    render: () => <PendingVenturesQueue ventures={[]} onApprove={() => {}} onReject={() => {}} />,
};

export const ApproveDialog: Story = {
    render: () => (
        <ModerationDecisionDialog
            venture={samplePending[0]}
            decision="APPROVED"
            reason=""
            onReasonChange={() => {}}
            isSubmitting={false}
            onCancel={() => {}}
            onConfirm={() => {}}
        />
    ),
};

export const RejectDialog: Story = {
    render: () => (
        <ModerationDecisionDialog
            venture={samplePending[0]}
            decision="REJECTED"
            reason="Please add clearer deliverable details."
            onReasonChange={() => {}}
            isSubmitting={false}
            onCancel={() => {}}
            onConfirm={() => {}}
        />
    ),
};
