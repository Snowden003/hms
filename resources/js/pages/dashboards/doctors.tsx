import { Head, useForm, router } from '@inertiajs/react';
import {
    CalendarDays,
    Copy,
    KeyRound,
    LayoutGrid,
    List,
    MoreHorizontal,
    Pencil,
    Plus,
    Search,
    Stethoscope,
    Trash2,
    UserPlus,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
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
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useI18n } from '@/i18n';
import { doctors } from '@/routes/dashboards';
import {
    destroy as destroyDoctor,
    store as storeDoctor,
    update as updateDoctor,
} from '@/routes/dashboards/doctors';

interface Doctor {
    id: number;
    name: string;
    email: string;
    specialty: string | null;
    shift: string | null;
    phone: string | null;
    license_number: string | null;
    consultation_fee: number | null;
    share_percentage: number | null;
    visits_today: number;
    visits_week: number;
    visits_month: number;
}

interface SelectOption {
    value: string;
    label: string;
}

interface NewDoctorCredentials {
    doctorCreated?: boolean;
    doctorEmail?: string;
    doctorPassword?: string;
    doctorName?: string;
}

interface Props {
    doctors: Doctor[];
    specialties: SelectOption[];
    shifts: SelectOption[];
    newDoctorCredentials: NewDoctorCredentials;
}

interface DoctorFormProps {
    data: FormData;
    setData: (key: keyof FormData, value: string) => void;
    errors: Partial<Record<keyof FormData, string>>;
    processing: boolean;
    reset: () => void;
    setAddOpen: (open: boolean) => void;
    setEditDoctor: (doctor: Doctor | null) => void;
    specialties: SelectOption[];
    shifts: SelectOption[];
    onSubmit: (e: React.FormEvent) => void;
    submitLabel: string;
}

type FormData = {
    name: string;
    specialty: string;
    shift: string;
    phone: string;
    consultation_fee: string;
    share_percentage: string;
    email: string;
};

function DoctorForm({
    data,
    setData,
    errors,
    processing,
    reset,
    setAddOpen,
    setEditDoctor,
    specialties,
    shifts,
    onSubmit,
    submitLabel,
}: DoctorFormProps) {
    const { t } = useI18n();

    const formatSpecialty = (spec: string) => {
        const key = spec.toLowerCase().replace(/[-\s]/g, '_');
        const translated = t(`specialties.${key}`);

        if (translated && translated !== `specialties.${key}`) {
return translated;
}

        return specialties.find((s) => s.value === spec)?.label ?? spec;
    };

    const formatShift = (shiftVal: string) => {
        const key = shiftVal.toLowerCase().replace(/[-\s]/g, '_');
        const translated = t(`shifts.${key}`);

        if (translated && translated !== `shifts.${key}`) {
return translated;
}

        return shifts.find((s) => s.value === shiftVal)?.label ?? shiftVal;
    };

    return (
        <form onSubmit={onSubmit} className="grid gap-4 py-2">
            <div className="grid gap-1.5">
                <Label htmlFor="doc-name">{t('dashboard.reception.fullName')} *</Label>
                <Input
                    id="doc-name"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    placeholder="Dr. John Smith"
                />
                {errors.name && (
                    <p className="text-sm text-destructive">
                        {errors.name}
                    </p>
                )}
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1.5">
                    <Label htmlFor="doc-specialty">{t('dashboard.reception.specialty')} *</Label>
                    <select
                        id="doc-specialty"
                        value={data.specialty}
                        onChange={(e) =>
                            setData('specialty', e.target.value)
                        }
                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-2"
                    >
                        <option value="">{t('dashboard.reception.selectSpecialty')}</option>
                        {specialties.map((s) => (
                            <option key={s.value} value={s.value}>
                                {formatSpecialty(s.value)}
                            </option>
                        ))}
                    </select>
                    {errors.specialty && (
                        <p className="text-sm text-destructive">
                            {errors.specialty}
                        </p>
                    )}
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="doc-shift">{t('dashboard.reception.shift')} *</Label>
                    <select
                        id="doc-shift"
                        value={data.shift}
                        onChange={(e) => setData('shift', e.target.value)}
                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-2"
                    >
                        <option value="">{t('dashboard.reception.selectShift')}</option>
                        {shifts.map((s) => (
                            <option key={s.value} value={s.value}>
                                {formatShift(s.value)}
                            </option>
                        ))}
                    </select>
                    {errors.shift && (
                        <p className="text-sm text-destructive">
                            {errors.shift}
                        </p>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1.5">
                    <Label htmlFor="doc-phone">{t('patients.phone')}</Label>
                    <Input
                        id="doc-phone"
                        value={data.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                        placeholder="e.g. 0700000000"
                    />
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="doc-fee">{t('dashboard.reception.consultationFee')}</Label>
                    <Input
                        id="doc-fee"
                        type="number"
                        min={0}
                        value={data.consultation_fee}
                        onChange={(e) =>
                            setData('consultation_fee', e.target.value)
                        }
                        placeholder="e.g. 500"
                    />
                </div>
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor="doc-share">
                    {t('doctors.sharePercentage')} (%)
                </Label>
                <Input
                    id="doc-share"
                    type="number"
                    min={0}
                    max={100}
                    step="0.01"
                    value={data.share_percentage}
                    onChange={(e) =>
                        setData('share_percentage', e.target.value)
                    }
                    placeholder="e.g. 40"
                />
                {errors.share_percentage && (
                    <p className="text-sm text-destructive">
                        {errors.share_percentage}
                    </p>
                )}
            </div>

            <Separator />

            <div className="grid gap-1.5">
                <Label htmlFor="doc-email">{t('dashboard.reception.email')} *</Label>
                <Input
                    id="doc-email"
                    type="email"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    placeholder="doctor@hospital.local"
                />
                {errors.email && (
                    <p className="text-sm text-destructive">
                        {errors.email}
                    </p>
                )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                        reset();
                        setAddOpen(false);
                        setEditDoctor(null);
                    }}
                >
                    {t('common.cancel')}
                </Button>
                <Button type="submit" disabled={processing}>
                    <UserPlus className="mr-2 h-4 w-4" />
                    {submitLabel}
                </Button>
            </div>
        </form>
    );
}

export default function DoctorsManagement({
    doctors: doctorList,
    specialties,
    shifts,
    newDoctorCredentials,
}: Props) {
    const { t, locale } = useI18n();
    const [addOpen, setAddOpen] = useState(false);
    const [editDoctor, setEditDoctor] = useState<Doctor | null>(null);
    const [deleteDoctor, setDeleteDoctor] = useState<Doctor | null>(null);
    const [credsOpen, setCredsOpen] = useState(false);
    const [creds, setCreds] = useState<NewDoctorCredentials>({});
    const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
    const [searchQuery, setSearchQuery] = useState('');

    const filteredDoctors = useMemo(() => {
        if (!searchQuery) {
return doctorList;
}

        const query = searchQuery.toLowerCase();

        return doctorList.filter(
            (doc) =>
                doc.name.toLowerCase().includes(query) ||
                doc.email.toLowerCase().includes(query) ||
                doc.specialty?.toLowerCase().includes(query),
        );
    }, [doctorList, searchQuery]);

    const blankForm: FormData = {
        name: '',
        specialty: '',
        shift: '',
        phone: '',
        consultation_fee: '',
        share_percentage: '',
        email: '',
    };

    const { data, setData, post, put, processing, errors, reset } =
        useForm<FormData>(blankForm);

    useEffect(() => {
        if (newDoctorCredentials.doctorCreated) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- credentials dialog triggered by Inertia flash prop
            setCreds(newDoctorCredentials);
            setCredsOpen(true);
        }
    }, [newDoctorCredentials]);

    const formatSpecialty = (spec: string) => {
        const key = spec.toLowerCase().replace(/[-\s]/g, '_');
        const translated = t(`specialties.${key}`);

        if (translated && translated !== `specialties.${key}`) {
return translated;
}

        return specialties.find((s) => s.value === spec)?.label ?? spec;
    };

    const formatShift = (shiftVal: string) => {
        const key = shiftVal.toLowerCase().replace(/[-\s]/g, '_');
        const translated = t(`shifts.${key}`);

        if (translated && translated !== `shifts.${key}`) {
return translated;
}

        return shifts.find((s) => s.value === shiftVal)?.label ?? shiftVal;
    };

    function openEdit(doc: Doctor) {
        setEditDoctor(doc);
        setData({
            name: doc.name,
            specialty: doc.specialty ?? '',
            shift: doc.shift ?? '',
            phone: doc.phone ?? '',
            consultation_fee:
                doc.consultation_fee != null
                    ? String(doc.consultation_fee)
                    : '',
            share_percentage:
                doc.share_percentage != null
                    ? String(doc.share_percentage)
                    : '',
            email: doc.email,
        });
    }

    function handleAdd(e: React.FormEvent) {
        e.preventDefault();
        post(storeDoctor.url(), {
            onSuccess: () => {
                reset();
                setAddOpen(false);
            },
        });
    }

    function handleEdit(e: React.FormEvent) {
        e.preventDefault();

        if (!editDoctor) {
            return;
        }

        put(updateDoctor.url(editDoctor.id), {
            onSuccess: () => {
                reset();
                setEditDoctor(null);
            },
        });
    }

    function handleDelete() {
        if (!deleteDoctor) {
            return;
        }

        router.delete(destroyDoctor.url(deleteDoctor.id), {
            onSuccess: () => setDeleteDoctor(null),
        });
    }

    function copyToClipboard(text: string) {
        navigator.clipboard.writeText(text);
    }

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    };

    const topToday = [...doctorList].sort(
        (a, b) => b.visits_today - a.visits_today,
    )[0];
    const topWeek = [...doctorList].sort(
        (a, b) => b.visits_week - a.visits_week,
    )[0];
    const topMonth = [...doctorList].sort(
        (a, b) => b.visits_month - a.visits_month,
    )[0];

    const doctorFormProps = {
        data,
        setData,
        errors,
        processing,
        reset,
        setAddOpen,
        setEditDoctor,
        specialties,
        shifts,
    };

    return (
        <>
            <Head title={t('doctors.title')} />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            {t('doctors.title')}
                        </h1>
                        <p className="text-muted-foreground">
                            {t('doctors.description')}
                        </p>
                    </div>
                    <Button
                        onClick={() => {
                            reset();
                            setAddOpen(true);
                        }}
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        {t('doctors.addDoctor')}
                    </Button>
                </div>

                <Separator />

                {/* View Mode Toggle & Search */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setViewMode('grid')}
                            className={viewMode === 'grid' ? 'ring-2 ring-primary bg-muted' : ''}
                        >
                            <LayoutGrid className="mr-1 h-4 w-4" />
                            {locale === 'prs' ? 'کارت‌ها' : 'Grid View'}
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setViewMode('table')}
                            className={viewMode === 'table' ? 'ring-2 ring-primary bg-muted' : ''}
                        >
                            <List className="mr-1 h-4 w-4" />
                            {locale === 'prs' ? 'جدول' : 'Table View'}
                        </Button>
                    </div>
                    <div className="relative w-full sm:w-72">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder={locale === 'prs' ? 'جستجوی داکتر...' : 'Search instructors/doctors...'}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                </div>

                {/* Instructor Boxes / Grid View */}
                {viewMode === 'grid' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredDoctors.map((doc) => (
                            <Card key={doc.id} className="relative overflow-hidden border-border/60 hover:shadow-lg transition-all duration-300 flex flex-col justify-between">
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-12 w-12 border-2 border-primary/20 bg-primary/10 text-primary font-semibold">
                                                <AvatarFallback>
                                                    {getInitials(doc.name)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <CardTitle className="text-base font-semibold line-clamp-1">
                                                    {doc.name}
                                                </CardTitle>
                                                <CardDescription className="text-xs line-clamp-1 text-muted-foreground">
                                                    {doc.email}
                                                </CardDescription>
                                            </div>
                                        </div>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="w-36">
                                                <DropdownMenuItem onClick={() => openEdit(doc)}>
                                                    <Pencil className="mr-2 h-4 w-4" />
                                                    {t('doctors.edit')}
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    className="text-destructive focus:text-destructive"
                                                    onClick={() => setDeleteDoctor(doc)}
                                                >
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    {t('doctors.delete')}
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4 pb-4">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Badge variant="secondary" className="font-medium text-xs">
                                            {doc.specialty ? formatSpecialty(doc.specialty) : 'General'}
                                        </Badge>
                                        {doc.shift && (
                                            <Badge variant={doc.shift === 'morning' ? 'default' : 'outline'} className="text-xs">
                                                {formatShift(doc.shift)}
                                            </Badge>
                                        )}
                                    </div>

                                    <div className="rounded-lg bg-muted/50 p-3 space-y-2 text-xs">
                                        <div className="flex justify-between text-muted-foreground">
                                            <span>{t('doctors.fee')}:</span>
                                            <span className="font-semibold text-foreground">
                                                {doc.consultation_fee != null
                                                    ? doc.consultation_fee.toLocaleString() + ' AFN'
                                                    : '—'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-muted-foreground">
                                            <span>{locale === 'prs' ? 'تلفن:' : 'Phone:'}</span>
                                            <span className="font-medium text-foreground">{doc.phone || '—'}</span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-1 pt-2 border-t text-center text-xs">
                                        <div className="bg-blue-50/50 dark:bg-blue-950/30 rounded p-1.5">
                                            <div className="text-muted-foreground text-[10px]">{t('doctors.visitsTodayCol')}</div>
                                            <div className="font-bold text-blue-600 dark:text-blue-400">{doc.visits_today}</div>
                                        </div>
                                        <div className="bg-emerald-50/50 dark:bg-emerald-950/30 rounded p-1.5">
                                            <div className="text-muted-foreground text-[10px]">{t('doctors.visitsWeekCol')}</div>
                                            <div className="font-bold text-emerald-600 dark:text-emerald-400">{doc.visits_week}</div>
                                        </div>
                                        <div className="bg-purple-50/50 dark:bg-purple-950/30 rounded p-1.5">
                                            <div className="text-muted-foreground text-[10px]">{t('doctors.visitsMonthCol')}</div>
                                            <div className="font-bold text-purple-600 dark:text-purple-400">{doc.visits_month}</div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                        {filteredDoctors.length === 0 && (
                            <div className="col-span-full rounded-xl border border-dashed p-12 text-center text-muted-foreground">
                                {t('doctors.noDoctors')}
                            </div>
                        )}
                    </div>
                )}

                {/* Table View */}
                {viewMode === 'table' && (
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="flex items-center gap-2">
                                    <Stethoscope className="h-5 w-5 text-blue-500" />
                                    {t('doctors.registeredDoctors')}
                                </CardTitle>
                                <CardDescription>
                                    {filteredDoctors.length}{' '}
                                    {locale === 'prs'
                                        ? 'داکتر در سیستم ثبت است.'
                                        : `${filteredDoctors.length !== 1 ? 'doctors' : 'doctor'} in the system.`}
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
                                {t('doctors.addDoctor')}
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="py-3 text-start font-medium text-muted-foreground">
                                                #ID
                                            </th>
                                            <th className="py-3 text-start font-medium">
                                                {t('doctors.name')}
                                            </th>
                                            <th className="py-3 text-start font-medium">
                                                {t('doctors.email')}
                                            </th>
                                            <th className="py-3 text-start font-medium">
                                                {t('doctors.specialty')}
                                            </th>
                                            <th className="py-3 text-start font-medium">
                                                {t('doctors.shift')}
                                            </th>
                                            <th className="py-3 text-start font-medium">
                                                {t('doctors.fee')} (AFN)
                                            </th>
                                            <th className="py-3 text-start font-medium">
                                                {t('doctors.sharePercentage')}
                                            </th>
                                            <th className="py-3 text-center font-medium">
                                                {t('doctors.visitsTodayCol')}
                                            </th>
                                            <th className="py-3 text-center font-medium">
                                                {t('doctors.visitsWeekCol')}
                                            </th>
                                            <th className="py-3 text-center font-medium">
                                                {t('doctors.visitsMonthCol')}
                                            </th>
                                            <th className="py-3 text-center font-medium">
                                                {t('doctors.actions')}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredDoctors.length === 0 && (
                                            <tr>
                                                <td
                                                    colSpan={11}
                                                    className="py-8 text-center text-muted-foreground"
                                                >
                                                    {t('doctors.noDoctors')}
                                                </td>
                                            </tr>
                                        )}
                                        {filteredDoctors.map((doc) => (
                                            <tr
                                                key={doc.id}
                                                className="border-b last:border-0 hover:bg-muted/30"
                                            >
                                                <td className="py-3 font-mono text-xs text-muted-foreground">
                                                    #{doc.id}
                                                </td>
                                                <td className="py-3 font-medium">
                                                    {doc.name}
                                                </td>
                                                <td className="py-3 text-muted-foreground">
                                                    {doc.email}
                                                </td>
                                                <td className="py-3 text-muted-foreground">
                                                    {doc.specialty
                                                        ? formatSpecialty(doc.specialty)
                                                        : '—'}
                                                </td>
                                                <td className="py-3">
                                                    {doc.shift ? (
                                                        <Badge
                                                            variant={
                                                                doc.shift ===
                                                                'morning'
                                                                    ? 'default'
                                                                    : 'secondary'
                                                            }
                                                        >
                                                            {formatShift(doc.shift)}
                                                        </Badge>
                                                    ) : (
                                                        '—'
                                                    )}
                                                </td>
                                                <td className="py-3">
                                                    {doc.consultation_fee != null
                                                        ? doc.consultation_fee.toLocaleString()
                                                        : '—'}
                                                </td>
                                                <td className="py-3">
                                                    {doc.share_percentage != null
                                                        ? `${Number(doc.share_percentage).toFixed(2)}%`
                                                        : '—'}
                                                </td>
                                                <td className="py-3 text-center font-semibold">
                                                    {doc.visits_today}
                                                </td>
                                                <td className="py-3 text-center font-semibold">
                                                    {doc.visits_week}
                                                </td>
                                                <td className="py-3 text-center font-semibold">
                                                    {doc.visits_month}
                                                </td>
                                                <td className="py-3">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <Button
                                                            size="icon"
                                                            variant="ghost"
                                                            onClick={() => openEdit(doc)}
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            size="icon"
                                                            variant="ghost"
                                                            className="text-destructive hover:text-destructive"
                                                            onClick={() => setDeleteDoctor(doc)}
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
                )}

                {/* Add Doctor Dialog */}
                <Dialog
                    open={addOpen}
                    onOpenChange={(v) => {
                        if (!v) {
                            reset();
                        }

                        setAddOpen(v);
                    }}
                >
                    <DialogContent className="max-w-lg">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <Stethoscope className="h-5 w-5" />
                                {t('doctors.registerDoctor')}
                            </DialogTitle>
                            <DialogDescription>
                                {t('doctors.credentialsDesc')}
                            </DialogDescription>
                        </DialogHeader>
                        <DoctorForm
                            {...doctorFormProps}
                            onSubmit={handleAdd}
                            submitLabel={t('doctors.registerDoctor')}
                        />
                    </DialogContent>
                </Dialog>

                {/* Edit Doctor Dialog */}
                <Dialog
                    open={editDoctor !== null}
                    onOpenChange={(v) => {
                        if (!v) {
                            reset();
                            setEditDoctor(null);
                        }
                    }}
                >
                    <DialogContent className="max-w-lg">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <Pencil className="h-5 w-5" />
                                {t('doctors.editDoctor')}
                            </DialogTitle>
                            <DialogDescription>
                                {t('doctors.editDoctorDescription').replace(
                                    '{{name}}',
                                    editDoctor?.name ?? '',
                                )}
                            </DialogDescription>
                        </DialogHeader>
                        <DoctorForm
                            {...doctorFormProps}
                            onSubmit={handleEdit}
                            submitLabel={t('doctors.updateDoctor')}
                        />
                    </DialogContent>
                </Dialog>

                {/* Delete Confirmation Dialog */}
                <Dialog
                    open={deleteDoctor !== null}
                    onOpenChange={(v) => {
                        if (!v) {
                            setDeleteDoctor(null);
                        }
                    }}
                >
                    <DialogContent className="max-w-sm">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2 text-destructive">
                                <Trash2 className="h-5 w-5" />
                                {t('doctors.deleteDoctor')}
                            </DialogTitle>
                            <DialogDescription>
                                {t('doctors.deleteConfirm').replace(
                                    '{{name}}',
                                    deleteDoctor?.name ?? '',
                                )}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button
                                variant="outline"
                                onClick={() => setDeleteDoctor(null)}
                            >
                                {t('doctors.cancel')}
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={handleDelete}
                            >
                                {t('doctors.delete')}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Credentials Dialog */}
                <Dialog open={credsOpen} onOpenChange={setCredsOpen}>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <KeyRound className="h-5 w-5 text-emerald-500" />
                                {t('doctors.credentialsTitle')}
                            </DialogTitle>
                            <DialogDescription>
                                {t('doctors.credentialsDesc')}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 rounded-lg border bg-muted/40 p-4">
                            <div className="space-y-1">
                                <p className="text-xs font-medium text-muted-foreground uppercase">
                                    {t('doctors.email')}
                                </p>
                                <div className="flex items-center gap-2">
                                    <code className="flex-1 rounded bg-background px-3 py-1.5 font-mono text-sm">
                                        {creds.doctorEmail}
                                    </code>
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        onClick={() =>
                                            copyToClipboard(
                                                creds.doctorEmail ?? '',
                                            )
                                        }
                                    >
                                        <Copy className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs font-medium text-muted-foreground uppercase">
                                    {t('doctors.password')}
                                </p>
                                <div className="flex items-center gap-2">
                                    <code className="flex-1 rounded bg-background px-3 py-1.5 font-mono text-sm">
                                        {creds.doctorPassword}
                                    </code>
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        onClick={() =>
                                            copyToClipboard(
                                                creds.doctorPassword ?? '',
                                            )
                                        }
                                    >
                                        <Copy className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <Button onClick={() => setCredsOpen(false)}>
                                {t('doctors.done')}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}

DoctorsManagement.layout = {
    breadcrumbs: [
        {
            title: 'Doctors',
            href: doctors(),
        },
    ],
};
