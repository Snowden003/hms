import { Head, useForm, router } from '@inertiajs/react';
import { Pencil, Pill, Plus, Trash2, UserPlus } from 'lucide-react';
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
import { formatCurrency } from '@/lib/utils';
import { pharmacyManagement } from '@/routes/dashboards';
import {
    destroy as destroyPharmacist,
    store as storePharmacist,
    update as updatePharmacist,
} from '@/routes/dashboards/pharmacy-management';

interface Pharmacist {
    id: number;
    name: string;
    last_name: string | null;
    full_name: string;
    username: string | null;
    email: string;
    phone: string | null;
    prescriptions_today: number;
    prescriptions_week: number;
    prescriptions_month: number;
    sales_today: number;
    sales_week: number;
    sales_month: number;
}

interface Props {
    pharmacists: Pharmacist[];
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

export default function PharmacyManagement({
    pharmacists: pharmacistList,
    nextUserId,
}: Props) {
    const [addOpen, setAddOpen] = useState(false);
    const [editPharmacist, setEditPharmacist] = useState<Pharmacist | null>(
        null,
    );
    const [deletePharmacist, setDeletePharmacist] = useState<Pharmacist | null>(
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

    function openEdit(pharmacist: Pharmacist) {
        setEditPharmacist(pharmacist);
        setData({
            name: pharmacist.name,
            last_name: pharmacist.last_name ?? '',
            username: pharmacist.username ?? '',
            phone: pharmacist.phone ?? '',
            email: pharmacist.email,
            password: '',
        });
    }

    function handleAdd(e: React.FormEvent) {
        e.preventDefault();
        post(storePharmacist.url(), {
            onSuccess: () => {
                reset();
                setAddOpen(false);
            },
        });
    }

    function handleEdit(e: React.FormEvent) {
        e.preventDefault();

        if (!editPharmacist) {
            return;
        }

        put(updatePharmacist.url(editPharmacist.id), {
            onSuccess: () => {
                reset();
                setEditPharmacist(null);
            },
        });
    }

    function handleDelete() {
        if (!deletePharmacist) {
            return;
        }

        router.delete(destroyPharmacist.url(deletePharmacist.id), {
            onSuccess: () => setDeletePharmacist(null),
        });
    }

    const topToday = [...pharmacistList].sort(
        (a, b) => b.prescriptions_today - a.prescriptions_today,
    )[0];
    const topWeek = [...pharmacistList].sort(
        (a, b) => b.prescriptions_week - a.prescriptions_week,
    )[0];
    const topMonth = [...pharmacistList].sort(
        (a, b) => b.prescriptions_month - a.prescriptions_month,
    )[0];

    function renderForm(
        onSubmit: (e: React.FormEvent) => void,
        submitLabel: string,
        onCancel: () => void,
        pharmacistId: number | null,
    ) {
        return (
            <form onSubmit={onSubmit} className="grid gap-4 py-2">
                <div className="flex flex-col items-center gap-2 py-2">
                    <Label
                        htmlFor="pharmacist-id"
                        className="text-xs text-muted-foreground"
                    >
                        Assigned ID
                    </Label>
                    <div
                        id="pharmacist-id"
                        className="inline-flex items-center justify-center rounded-lg border-2 border-dashed border-primary/30 bg-primary/5 px-6 py-2.5 font-mono text-2xl font-bold tracking-widest text-primary"
                    >
                        #{String(pharmacistId).padStart(4, '0')}
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Unique pharmacist identifier in the system.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-1.5">
                        <Label htmlFor="pharmacist-name">First Name *</Label>
                        <Input
                            id="pharmacist-name"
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
                        <Label htmlFor="pharmacist-last-name">
                            Last Name *
                        </Label>
                        <Input
                            id="pharmacist-last-name"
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
                    <Label htmlFor="pharmacist-username">Username *</Label>
                    <Input
                        id="pharmacist-username"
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
                    <Label htmlFor="pharmacist-phone">Phone</Label>
                    <Input
                        id="pharmacist-phone"
                        value={data.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                        placeholder="e.g. 0700000000"
                    />
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="pharmacist-email">Email *</Label>
                    <Input
                        id="pharmacist-email"
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="pharmacist@hospital.local"
                    />
                    {errors.email && (
                        <p className="text-sm text-destructive">
                            {errors.email}
                        </p>
                    )}
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="pharmacist-password">
                        Password{' '}
                        {pharmacistId ? '(leave blank to keep current)' : '*'}
                    </Label>
                    <Input
                        id="pharmacist-password"
                        type="password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        placeholder={
                            pharmacistId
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
        <div className="space-y-6 p-4 sm:p-6 lg:p-8">
            <Head title="Pharmacy Management" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Pharmacy Management
                        </h1>
                        <p className="text-muted-foreground">
                            Manage pharmacist accounts and track pharmacy sales.
                        </p>
                    </div>
                    <Button
                        onClick={() => {
                            reset();
                            setAddOpen(true);
                        }}
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Pharmacist
                    </Button>
                </div>

                <Separator />

                <div className="grid gap-4 sm:grid-cols-3">
                    {[
                        {
                            label: 'Top Pharmacist Today',
                            pharmacist: topToday,
                            count: topToday?.prescriptions_today,
                            unit: 'today',
                        },
                        {
                            label: 'Top Pharmacist This Week',
                            pharmacist: topWeek,
                            count: topWeek?.prescriptions_week,
                            unit: 'this week',
                        },
                        {
                            label: 'Top Pharmacist This Month',
                            pharmacist: topMonth,
                            count: topMonth?.prescriptions_month,
                            unit: 'this month',
                        },
                    ].map(({ label, pharmacist, count, unit }) => (
                        <Card key={label}>
                            <CardHeader className="pb-2">
                                <CardDescription className="flex items-center gap-1.5">
                                    <Pill className="h-4 w-4" />
                                    {label}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {pharmacist && count && count > 0 ? (
                                    <>
                                        <p className="text-lg font-bold">
                                            {pharmacist.full_name}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {count} prescriptions {unit}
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
                                <Pill className="h-5 w-5 text-emerald-500" />
                                Registered Pharmacists
                            </CardTitle>
                            <CardDescription>
                                {pharmacistList.length} pharmacist
                                {pharmacistList.length !== 1 ? 's' : ''} in the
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
                            Add Pharmacist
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
                                            Prescriptions
                                        </th>
                                        <th className="py-3 text-center font-medium">
                                            Sales (AFN)
                                        </th>
                                        <th className="py-3 text-center font-medium">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pharmacistList.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={8}
                                                className="py-8 text-center text-muted-foreground"
                                            >
                                                No pharmacists registered yet.
                                                Click "Add Pharmacist" to get
                                                started.
                                            </td>
                                        </tr>
                                    )}
                                    {pharmacistList.map((pharmacist) => (
                                        <tr
                                            key={pharmacist.id}
                                            className="border-b last:border-0 hover:bg-muted/30"
                                        >
                                            <td className="py-3 font-mono text-xs text-muted-foreground">
                                                #{pharmacist.id}
                                            </td>
                                            <td className="py-3 font-medium">
                                                {pharmacist.full_name}
                                            </td>
                                            <td className="py-3 text-muted-foreground">
                                                {pharmacist.username ?? '—'}
                                            </td>
                                            <td className="py-3 text-muted-foreground">
                                                {pharmacist.email}
                                            </td>
                                            <td className="py-3 text-muted-foreground">
                                                {pharmacist.phone ?? '—'}
                                            </td>
                                            <td className="py-3 text-center">
                                                <div className="flex flex-col items-center gap-0.5 text-xs">
                                                    <span className="font-semibold">
                                                        {
                                                            pharmacist.prescriptions_today
                                                        }
                                                    </span>
                                                    <span className="text-muted-foreground">
                                                        {
                                                            pharmacist.prescriptions_week
                                                        }{' '}
                                                        /{' '}
                                                        {
                                                            pharmacist.prescriptions_month
                                                        }
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-3 text-center">
                                                <div className="flex flex-col items-center gap-0.5 text-xs">
                                                    <span className="font-semibold">
                                                        {formatCurrency(
                                                            pharmacist.sales_today,
                                                        )}
                                                    </span>
                                                    <span className="text-muted-foreground">
                                                        {formatCurrency(
                                                            pharmacist.sales_week,
                                                        )}{' '}
                                                        /{' '}
                                                        {formatCurrency(
                                                            pharmacist.sales_month,
                                                        )}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-3">
                                                <div className="flex items-center justify-center gap-1">
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            openEdit(pharmacist)
                                                        }
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="text-destructive hover:text-destructive"
                                                        onClick={() =>
                                                            setDeletePharmacist(
                                                                pharmacist,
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
                    <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <Pill className="h-5 w-5" />
                                Register New Pharmacist
                            </DialogTitle>
                            <DialogDescription>
                                Fill in the details below to create a new
                                pharmacist account.
                            </DialogDescription>
                        </DialogHeader>
                        {renderForm(
                            handleAdd,
                            'Register Pharmacist',
                            () => {
                                reset();
                                setAddOpen(false);
                            },
                            nextUserId,
                        )}
                    </DialogContent>
                </Dialog>

                <Dialog
                    open={editPharmacist !== null}
                    onOpenChange={(v) => {
                        if (!v) {
                            reset();
                            setEditPharmacist(null);
                        }
                    }}
                >
                    <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <Pencil className="h-5 w-5" />
                                Edit Pharmacist
                            </DialogTitle>
                            <DialogDescription>
                                Update pharmacist #{editPharmacist?.id} —{' '}
                                {editPharmacist?.full_name}
                            </DialogDescription>
                        </DialogHeader>
                        {renderForm(
                            handleEdit,
                            'Save Changes',
                            () => {
                                reset();
                                setEditPharmacist(null);
                            },
                            editPharmacist?.id ?? null,
                        )}
                    </DialogContent>
                </Dialog>

                <Dialog
                    open={deletePharmacist !== null}
                    onOpenChange={(v) => {
                        if (!v) {
                            setDeletePharmacist(null);
                        }
                    }}
                >
                    <DialogContent className="max-w-sm max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2 text-destructive">
                                <Trash2 className="h-5 w-5" />
                                Delete Pharmacist
                            </DialogTitle>
                            <DialogDescription>
                                Are you sure you want to delete{' '}
                                <strong>{deletePharmacist?.full_name}</strong>?
                                This action cannot be undone.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button
                                variant="outline"
                                onClick={() => setDeletePharmacist(null)}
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
        </div>
    );
}

PharmacyManagement.layout = {
    breadcrumbs: [
        {
            title: 'Pharmacy Management',
            href: pharmacyManagement(),
        },
    ],
};
