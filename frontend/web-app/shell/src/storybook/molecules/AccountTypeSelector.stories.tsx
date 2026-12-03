import type { Meta, StoryObj } from '@storybook/react-vite';
import AccountTypeSelector from '../../components/molecules/AccountTypeSelector';

const meta = { title: 'Molecules/AccountTypeSelector', component: AccountTypeSelector } satisfies Meta<typeof AccountTypeSelector>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Student: Story = { args: { value: 'student', onChange: () => {} } };
export const Client: Story = { args: { value: 'client', onChange: () => {} } };