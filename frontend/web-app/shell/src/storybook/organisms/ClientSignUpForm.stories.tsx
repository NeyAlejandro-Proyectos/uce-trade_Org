import type { Meta, StoryObj } from '@storybook/react-vite';
import ClientSignUpForm from '../../components/organisms/ClientSignUpForm';

const meta = { title: 'Organisms/ClientSignUpForm', component: ClientSignUpForm } satisfies Meta<typeof ClientSignUpForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};