import { Head, useForm, router } from '@inertiajs/react';
import { FlaskConical, Pencil, Plus, Trash2, UserPlus } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { laboratoryManagement } from '@/routes/dashboards';
import {
    destroy as destroyTechnician,
    store as storeTechnician,
    update as updateTechnician,
} from '@/routes/dashboards/laboratory-management';

interface Technician {
    id: number;
    name: string;
    last_name: string | null;
    full_name: string;
    username: string | null;
    email: string;
    phone: string | null;
    results_today: number;
    results_week: number;
    results_month: number;
}

interface Props {
    technicians: Technician[];
    nextUserId: number;
}

type FormData = {
    name: string;
    last_name: string;
    username: string;
    phone: string;
    email: string;
    password: string;
};

export default function LaboratoryManagement({
    technicians: technicianList,
    nextUserId,
}: Props) {
    const [addOpen, setAddOpen] = useState(false);
    const [editTechnician, setEditTechnician] = useState<Technician | null>(
        null,
    );
    const [deleteTechnician, setDeleteTechnician] = useState<Technician | null>(
        null,
    );

    const blankForm: FormData = {
        name: '',
        last_name: '',
        username: '',
        phone: '',
        email: '',
        password: '',
    };

    const { data, setData, post, put, processing, errors, reset } =
        useForm<FormData>(blankForm);

    function openEdit(technician: Technician) {
        setEditTechnician(technician);
        setData({
            name: technician.name,
            last_name: technician.last_name ?? '',
            username: technician.username ?? '',
            phone: technician.phone ?? '',
            email: technician.email,
            password: '',
        });
    }

    function handleAdd(e: React.FormEvent) {
        e.preventDefault();
        post(storeTechnician.url(), {
            onSuccess: () => {
                reset();
                setAddOpen(false);
            },
        });
    }

    function handleEdit(e: React.FormEvent) {
        e.preventDefault();

        if (!editTechnician) {
            return;
        }

        put(updateTechnician.url(editTechnician.id), {
            onSuccess: () => {
                reset();
                setEditTechnician(null);
            },
        });
    }

    function handleDelete() {
        if (!deleteTechnician) {
            return;
        }

        router.delete(destroyTechnician.url(deleteTechnician.id), {
            onSuccess: () => setDeleteTechnician(null),
        });
    }

    const topToday = [...technicianList].sort(
        (a, b) => b.results_today - a.results_today,
    )[0];
    const topWeek = [...technicianList].sort(
        (a, b) => b.results_week - a.results_week,
    )[0];
    const topMonth = [...technicianList].sort(
        (a, b) => b.results_month - a.results_month,
    )[0];

    function renderForm(
        onSubmit: (e: React.FormEvent) => void,
        submitLabel: string,
        onCancel: () => void,
        technicianId: number | null,
    ) {
        return (
            <form onSubmit={onSubmit} className="grid gap-4 py-2">
                <div className="flex flex-col items-center gap-2 py-2">
                    <Label
                        htmlFor="technician-id"
                        className="text-xs text-muted-foreground"
                    >
                        Assigned ID
                    </Label>
                    <div
                        id="technician-id"
                        className="inline-flex items-center justify-center rounded-lg border-2 border-dashed border-primary/30 bg-primary/5 px-6 py-2.5 font-mono text-2xl font-bold tracking-widest text-primary"
                    >
                        #{String(technicianId).padStart(4, '0')}
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Unique technician identifier in the system.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-1.5">
                        <Label htmlFor="technician-name">First Name *</Label>
                        <Input
                            id="technician-name"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="e.g. Sara"
                        />
                        {errors.name && (
                            <p className="text-sm text-destructive">
                                {errors.name}
                            </p>
                        )}
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="technician-last-name">
                            Last Name *
                        </Label>
                        <Input
                            id="technician-last-name"
                            value={data.last_name}
                            onChange={(e) =>
                                setData('last_name', e.target.value)
                            }
                            placeholder="e.g. Ahmadi"
                        />
                        {errors.last_name && (
                            <p className="text-sm text-destructive">
                                {errors.last_name}
                            </p>
                        )}
                    </div>
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="technician-username">Username *</Label>
                    <Input
                        id="technician-username"
                        value={data.username}
                        onChange={(e) => setData('username', e.target.value)}
                        placeholder="e.g. sara.ahmadi"
                    />
                    {errors.username && (
                        <p className="text-sm text-destructive">
                            {errors.username}
                        </p>
                    )}
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="technician-phone">Phone</Label>
                    <Input
                        id="technician-phone"
                        value={data.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                        placeholder="e.g. 0700000000"
                    />
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="technician-email">Email *</Label>
                    <Input
                        id="technician-email"
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="technician@hospital.local"
                    />
                    {errors.email && (
                        <p className="text-sm text-destructive">
                            {errors.email}
                        </p>
                    )}
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="technician-password">
                        Password{' '}
                        {technicianId ? '(leave blank to keep current)' : '*'}
                    </Label>
                    <Input
                        id="technician-password"
                        type="password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        placeholder={
                            technicianId
                                ? 'Enter new password'
                                : 'Enter password'
                        }
                    />
                    {errors.password && (
                        <p className="text-sm text-destructive">
                            {errors.password}
                        </p>
                    )}
                </div>

                <div className="flex justify-end gap-2 pt-2">
                    <Button type="button" variant="outline" onClick={onCancel}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={processing}>
                        <UserPlus className="mr-2 h-4 w-4" />
                        {submitLabel}
                    </Button>
                </div>
            </form>
        );
    }

    return (
        <>
            <Head title="Laboratory Management" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Laboratory Management
                        </h1>
                        <p className="text-muted-foreground">
                            Manage technician accounts and track laboratory activity.
                        </p>
                    </div>
                    <Button
                        onClick={() => {
                            reset();
                            setAddOpen(true);
                        }}
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Technician
                    </Button>
                </div>

                <Separator />

                <div className="grid gap-4 sm:grid-cols-3">
                    {[
                        {
                            label: 'Top Technician Today',
                            technician: topToday,
                            count: topToday?.results_today,
                            unit: 'today',
                        },
                        {
                            label: 'Top Technician This Week',
                            technician: topWeek,
                            count: topWeek?.results_week,
                            unit: 'this week',
                        },
                        {
                            label: 'Top Technician This Month',
                            technician: topMonth,
                            count: topMonth?.results_month,
                            unit: 'this month',
                        },
                    ].map(({ label, technician, count, unit }) => (
                        <Card key={label}>
                            <CardHeader className="pb-2">
                                <CardDescription className="flex items-center gap-1.5">
                                    <FlaskConical className="h-4 w-4" />
                                    {label}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {technician && count && count > 0 ? (
                                    <>
                                        <p className="text-lg font-bold">
                                            {technician.full_name}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {count} results {unit}
                                        </p>
                                    </>
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        No activity {unit}
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2">
                                <FlaskConical className="h-5 w-5 text-emerald-500" />
                                Registered Technicians
                            </CardTitle>
                            <CardDescription>
                                {technicianList.length} technician
                                {technicianList.length !== 1 ? 's' : ''} in the
                                system.
                            </CardDescription>
                        </div>
                        <Button
                            size="sm"
                            onClick={() => {
                                reset();
                                setAddOpen(true);
                            }}
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            Add Technician
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b">
                                        <th className="py-3 text-left font-medium text-muted-foreground">
                                            #ID
                                        </th>
                                        <th className="py-3 text-left font-medium">
                                            Name
                                        </th>
                                        <th className="py-3 text-left font-medium">
                                            Username
                                        </th>
                                        <th className="py-3 text-left font-medium">
                                            Email
                                        </th>
                                        <th className="py-3 text-left font-medium">
                                            Phone
                                        </th>
                                        <th className="py-3 text-center font-medium">
                                            Results (Today / Week / Month)
                                        </th>
                                        <th className="py-3 text-center font-medium">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {technicianList.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="py-8 text-center text-muted-foreground"
                                            >
                                                No technicians registered yet.
                                                Click "Add Technician" to get
                                                started.
                                            </td>
                                        </tr>
                                    )}
                                    {technicianList.map((technician) => (
                                        <tr
                                            key={technician.id}
                                            className="border-b last:border-0 hover:bg-muted/30"
                                        >
                                            <td className="py-3 font-mono text-xs text-muted-foreground">
                                                #{technician.id}
                                            </td>
                                            <td className="py-3 font-medium">
                                                {technician.full_name}
                                            </td>
                                            <td className="py-3 text-muted-foreground">
                                                {technician.username ?? '—'}
                                            </td>
                                            <td className="py-3 text-muted-foreground">
                                                {technician.email}
                                            </td>
                                            <td className="py-3 text-muted-foreground">
                                                {technician.phone ?? '—'}
                                            </td>
                                            <td className="py-3 text-center">
                                                <div className="flex flex-col items-center gap-0.5 text-xs">
                                                    <span className="font-semibold">
                                                        {
                                                            technician.results_today
                                                        }
                                                    </span>
                                                    <span className="text-muted-foreground">
                                                        {
                                                            technician.results_week
                                                        }{' '}
                                                        /{' '}
                                                        {
                                                            technician.results_month
                                                        }
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-3">
                                                <div className="flex items-center justify-center gap-1">
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            openEdit(technician)
                                                        }
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="text-destructive hover:text-destructive"
                                                        onClick={() =>
                                                            setDeleteTechnician(
                                                                technician,
                                                            )
                                                        }
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                <Dialog
                    open={addOpen}
                    onOpenChange={(v) => {
                        if (!v) {
                            reset();
                        }

                        setAddOpen(v);
                    }}
                >
                    <DialogContent className="max-w-xl">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <FlaskConical className="h-5 w-5" />
                                Register New Technician
                            </DialogTitle>
                            <DialogDescription>
                                Fill in the details below to create a new
                                technician account.
                            </DialogDescription>
                        </DialogHeader>
                        {renderForm(
                            handleAdd,
                            'Register Technician',
                            () => {
                                reset();
                                setAddOpen(false);
                            },
                            nextUserId,
                        )}
                    </DialogContent>
                </Dialog>

                <Dialog
                    open={editTechnician !== null}
                    onOpenChange={(v) => {
                        if (!v) {
                            reset();
                            setEditTechnician(null);
                        }
                    }}
                >
                    <DialogContent className="max-w-lg">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <Pencil className="h-5 w-5" />
                                Edit Technician
                            </DialogTitle>
                            <DialogDescription>
                                Update technician #{editTechnician?.id} —{' '}
                                {editTechnician?.full_name}
                            </DialogDescription>
                        </DialogHeader>
                        {renderForm(
                            handleEdit,
                            'Save Changes',
                            () => {
                                reset();
                                setEditTechnician(null);
                            },
                            editTechnician?.id ?? null,
                        )}
                    </DialogContent>
                </Dialog>

                <Dialog
                    open={deleteTechnician !== null}
                    onOpenChange={(v) => {
                        if (!v) {
                            setDeleteTechnician(null);
                        }
                    }}
                >
                    <DialogContent className="max-w-sm">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2 text-destructive">
                                <Trash2 className="h-5 w-5" />
                                Delete Technician
                            </DialogTitle>
                            <DialogDescription>
                                Are you sure you want to delete{' '}
                                <strong>{deleteTechnician?.full_name}</strong>?
                                This action cannot be undone.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button
                                variant="outline"
                                onClick={() => setDeleteTechnician(null)}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={handleDelete}
                            >
                                Delete
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}

LaboratoryManagement.layout = {
    breadcrumbs: [
        {
            title: 'Laboratory Management',
            href: laboratoryManagement(),
        },
    ],
};
