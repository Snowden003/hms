import { Form, Head, Link, usePage } from '@inertiajs/react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { edit } from '@/routes/profile';
import { send } from '@/routes/verification';
import type { Auth } from '@/types';

type PageProps = {
    auth: Auth;
};

function formatRole(role: string): string {
    return role
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function Profile({
    mustVerifyEmail,
    status,
}: {
    mustVerifyEmail: boolean;
    status?: string;
}) {
    const { auth } = usePage<PageProps>().props;
    const user = auth.user;
    const isDoctor = user.role === 'doctor';

    return (
        <>
            <Head title="Profile settings" />

            <h1 className="sr-only">Profile settings</h1>

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <Heading
                        variant="small"
                        title="Profile"
                        description="Update your personal and role information"
                    />
                    <Badge variant="secondary">{formatRole(user.role)}</Badge>
                </div>

                <Form
                    {...ProfileController.update.form()}
                    options={{
                        preserveScroll: true,
                    }}
                    className="space-y-6"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-6 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="name">First name</Label>
                                    <Input
                                        id="name"
                                        className="mt-1 block w-full"
                                        defaultValue={user.name}
                                        name="name"
                                        required
                                        autoComplete="given-name"
                                        placeholder="First name"
                                    />
                                    <InputError
                                        className="mt-2"
                                        message={errors.name}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="last_name">Last name</Label>
                                    <Input
                                        id="last_name"
                                        className="mt-1 block w-full"
                                        defaultValue={user.last_name ?? ''}
                                        name="last_name"
                                        autoComplete="family-name"
                                        placeholder="Last name"
                                    />
                                    <InputError
                                        className="mt-2"
                                        message={errors.last_name}
                                    />
                                </div>
                            </div>

                            <div className="grid gap-6 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="username">Username</Label>
                                    <Input
                                        id="username"
                                        className="mt-1 block w-full"
                                        defaultValue={user.username ?? ''}
                                        name="username"
                                        autoComplete="username"
                                        placeholder="Username"
                                    />
                                    <InputError
                                        className="mt-2"
                                        message={errors.username}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="phone">Phone number</Label>
                                    <Input
                                        id="phone"
                                        type="tel"
                                        className="mt-1 block w-full"
                                        defaultValue={user.phone ?? ''}
                                        name="phone"
                                        autoComplete="tel"
                                        placeholder="Phone number"
                                    />
                                    <InputError
                                        className="mt-2"
                                        message={errors.phone}
                                    />
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">Email address</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    className="mt-1 block w-full"
                                    defaultValue={user.email}
                                    name="email"
                                    required
                                    autoComplete="email"
                                    placeholder="Email address"
                                />
                                <InputError
                                    className="mt-2"
                                    message={errors.email}
                                />
                            </div>

                            {mustVerifyEmail &&
                                user.email_verified_at === null && (
                                    <div>
                                        <p className="-mt-4 text-sm text-muted-foreground">
                                            Your email address is unverified.{' '}
                                            <Link
                                                href={send()}
                                                as="button"
                                                className="text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current! dark:decoration-neutral-500"
                                            >
                                                Click here to re-send the
                                                verification email.
                                            </Link>
                                        </p>

                                        {status ===
                                            'verification-link-sent' && (
                                            <div className="mt-2 text-sm font-medium text-green-600">
                                                A new verification link has been
                                                sent to your email address.
                                            </div>
                                        )}
                                    </div>
                                )}

                            {isDoctor && (
                                <div className="space-y-6 rounded-xl border bg-muted/30 p-4 sm:p-5">
                                    <Heading
                                        variant="small"
                                        title="Doctor details"
                                        description="Information shown to patients and staff"
                                    />

                                    <div className="grid gap-6 sm:grid-cols-2">
                                        <div className="grid gap-2">
                                            <Label htmlFor="specialty">
                                                Specialty
                                            </Label>
                                            <Input
                                                id="specialty"
                                                className="mt-1 block w-full"
                                                defaultValue={
                                                    user.specialty ?? ''
                                                }
                                                name="specialty"
                                                placeholder="e.g. Cardiology"
                                            />
                                            <InputError
                                                className="mt-2"
                                                message={errors.specialty}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="license_number">
                                                License number
                                            </Label>
                                            <Input
                                                id="license_number"
                                                className="mt-1 block w-full"
                                                defaultValue={
                                                    user.license_number ?? ''
                                                }
                                                name="license_number"
                                                placeholder="Medical license number"
                                            />
                                            <InputError
                                                className="mt-2"
                                                message={errors.license_number}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid gap-6 sm:grid-cols-2">
                                        <div className="grid gap-2">
                                            <Label htmlFor="consultation_fee">
                                                Consultation fee
                                            </Label>
                                            <Input
                                                id="consultation_fee"
                                                type="number"
                                                min="0"
                                                className="mt-1 block w-full"
                                                defaultValue={
                                                    user.consultation_fee ?? ''
                                                }
                                                name="consultation_fee"
                                                placeholder="Consultation fee"
                                            />
                                            <InputError
                                                className="mt-2"
                                                message={
                                                    errors.consultation_fee
                                                }
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="shift">Shift</Label>
                                            <select
                                                id="shift"
                                                name="shift"
                                                defaultValue={
                                                    user.shift ?? ''
                                                }
                                                className="h-10 rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm"
                                            >
                                                <option value="">
                                                    Select shift
                                                </option>
                                                <option value="morning">
                                                    Morning
                                                </option>
                                                <option value="evening">
                                                    Evening
                                                </option>
                                            </select>
                                            <InputError
                                                className="mt-2"
                                                message={errors.shift}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="bio">Bio</Label>
                                        <Textarea
                                            id="bio"
                                            className="mt-1 block w-full"
                                            defaultValue={user.bio ?? ''}
                                            name="bio"
                                            rows={4}
                                            placeholder="Short professional biography"
                                        />
                                        <InputError
                                            className="mt-2"
                                            message={errors.bio}
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center gap-4">
                                <Button
                                    disabled={processing}
                                    data-test="update-profile-button"
                                >
                                    Save
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>

            <DeleteUser />
        </>
    );
}

Profile.layout = {
    breadcrumbs: [
        {
            title: 'Profile settings',
            href: edit(),
        },
    ],
};
