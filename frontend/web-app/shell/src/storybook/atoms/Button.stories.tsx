import type { Meta, StoryObj } from '@storybook/react-vite';
import Button from '../../components/atoms/Button';

const meta = { title: 'Atoms/Button', component: Button } satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { children: 'Sign up' } };
export const Disabled: Story = { args: { children: 'Sign up', disabled: true } };