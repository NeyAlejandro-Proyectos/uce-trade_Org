import type { Meta, StoryObj } from '@storybook/react-vite';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import ProfileForm from '../../components/organisms/ProfileForm';
import { createProfileSchema, type ProfileForm as ProfileFormValues, type UserProfile } from '../../model/profile';

const meta = { title: 'Organisms/ProfileForm' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const studentProfile: UserProfile = {
    id: '1',
    email: 'kdmoralesv@uce.edu.ec',
    role: 'UCE_STUDENT',
    fullName: 'Karina Morales',
    faculty: 'Facultad de Ingeniería y Ciencias Aplicadas',
    bio: 'I sell handmade crafts and design services',
    phone: '0991234567',
    avatarUrl: null,
    updatedAt: null,
};

const clientProfile: UserProfile = {
    ...studentProfile,
    id: '2',
    email: 'client@gmail.com',
    role: 'UCE_CLIENT',
    fullName: 'Ana Pérez',
    faculty: null,
    bio: null,
};

function ProfileFormDemo({ profile }: { profile: UserProfile }) {
    const isStudent = profile.role === 'UCE_STUDENT';
    const form = useForm<ProfileFormValues>({
        resolver: zodResolver(createProfileSchema(isStudent)),
        defaultValues: {
            fullName: profile.fullName,
            faculty: profile.faculty ?? '',
            bio: profile.bio ?? '',
            phone: profile.phone ?? '',
            avatarUrl: profile.avatarUrl ?? '',
        },
    });
    const onSubmit = form.handleSubmit(() => {});

    return <ProfileForm profile={profile} isStudent={isStudent} form={form} onSubmit={onSubmit} isSaving={false} />;
}

export const Student: Story = { render: () => <ProfileFormDemo profile={studentProfile} /> };
export const Client: Story = { render: () => <ProfileFormDemo profile={clientProfile} /> };