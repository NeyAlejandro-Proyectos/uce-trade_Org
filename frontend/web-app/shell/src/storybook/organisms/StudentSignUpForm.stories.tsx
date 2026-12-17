import type { Meta, StoryObj } from '@storybook/react-vite';
import StudentSignUpForm from '../../components/organisms/StudentSignUpForm';

const meta = { title: 'Organisms/StudentSignUpForm', component: StudentSignUpForm } satisfies Meta<typeof StudentSignUpForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};