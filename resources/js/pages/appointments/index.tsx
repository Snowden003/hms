import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    IconAlertCircle,
    IconCalendar,
    IconCalendarCheck,
    IconCalendarEvent,
    IconCalendarPlus,
    IconCalendarTime,
    IconCheck,
    IconChevronLeft,
    IconChevronRight,
    IconClock,
    IconFilter,
    IconList,
    IconPhone,
    IconPlus,
    IconSearch,
    IconStethoscope,
    IconTrash,
    IconUser,
    IconUserCheck,
    IconUsers,
    IconX,
} from '@tabler/icons-react';
import React, { useEffect, useState } from 'react';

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
    DataTable,
    DataTableBody,
    DataTableCell,
    DataTableHead,
    DataTableHeader,
    DataTableRow,
} from '@/components/ui/data-table';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/ui/page-header';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { StatCard } from '@/components/ui/stat-card';
import { Textarea } from '@/components/ui/textarea';
import { useI18n } from '@/i18n';
import { cn, formatCurrency } from '@/lib/utils';
import {
    checkIn as checkInRoute,
    index as indexAppointmentRoute,
    slots as slotsRoute,
    status as statusAppointmentRoute,
    store as storeAppointmentRoute,
} from '@/routes/appointments';
import { show as showPatientRoute } from '@/routes/patients';

interface Doctor {
    id: number;
    name: string;
    specialty: string | null;
    shift: 'morning' | 'evening' | null;
    consultation_fee: number | null;
}

interface PatientOption {
    id: number;
    full_name: string;
    national_id: string | null;
    phone: string | null;
}

interface AppointmentItem {
    id: number;
    appointment_number: string;
    patient_id: number;
    doctor_id: number;
    appointment_date: string;
    start_time: string;
    end_time: string;
    status: string;
    type: string;
    reason: string | null;
    cancellation_reason: string | null;
    visit_id: number | null;
    patient: {
        id: number;
        full_name: string;
        national_id: string | null;
        phone: string | null;
        gender: string | null;
    };
    doctor: {
        id: number;
        name: string;
        specialty: string | null;
        shift: string | null;
    };
    visit: {
        id: number;
        status: string;
    } | null;
}

interface TimeSlot {
    start_time: string;
    end_time: string;
    label: string;
    is_available: boolean;
    appointment: {
        id: number;
        appointment_number: string;
        patient_name: string;
        patient_national_id: string | null;
        patient_phone: string | null;
        status: string;
        status_label: string;
        type: string;
        type_label: string;
        reason: string | null;
        visit_id: number | null;
    } | null;
}

interface AppointmentIndexProps {
    appointments: AppointmentItem[];
    doctors: Doctor[];
    patients: PatientOption[];
    selectedDoctorId: number | null;
    selectedDate: string;
    slots: TimeSlot[];
    stats: {
        today_total: number;
        today_confirmed: number;
        today_arrived: number;
        today_completed: number;
        today_scheduled: number;
    };
    filters: {
        doctor_id: number | null;
        date: string | null;
        status: string | null;
        search: string | null;
        view: 'slots' | 'list';
    };
    statuses: Array<{ value: string; label: string; badge: string }>;
    types: Array<{ value: string; label: string }>;
}

export default function AppointmentsIndex({
    appointments,
    doctors,
    patients,
    selectedDoctorId,
    selectedDate,
    slots,
    stats,
    filters,
    statuses,
    types,
}: AppointmentIndexProps) {
    const { t } = useI18n();

    // Local filter states
    const [search, setSearch] = useState(filters.search ?? '');
    const [date, setDate] = useState(filters.date ?? selectedDate);
    const [doctorId, setDoctorId] = useState<string>(
        filters.doctor_id ? String(filters.doctor_id) : (selectedDoctorId ? String(selectedDoctorId) : 'all'),
    );
    const [statusFilter, setStatusFilter] = useState(filters.status ?? 'all');
    const [viewMode, setViewMode] = useState<'slots' | 'list'>(filters.view ?? 'slots');

    // Booking modal states
    const [isBookModalOpen, setIsBookModalOpen] = useState(false);
    const [dynamicSlots, setDynamicSlots] = useState<TimeSlot[]>(slots);
    const [isLoadingSlots, setIsLoadingSlots] = useState(false);
    const [patientSearchQuery, setPatientSearchQuery] = useState('');

    // Cancel modal states
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
    const [appointmentToCancel, setAppointmentToCancel] = useState<AppointmentItem | null>(null);
    const [cancellationReason, setCancellationReason] = useState('');

    // Form for booking
    const {
        data: bookForm,
        setData: setBookForm,
        post: submitBook,
        processing: isBooking,
        errors: bookErrors,
        reset: resetBookForm,
    } = useForm({
        patient_id: '',
        doctor_id: selectedDoctorId ? String(selectedDoctorId) : (doctors[0]?.id ? String(doctors[0].id) : ''),
        appointment_date: date,
        start_time: '',
        end_time: '',
        type: 'consultation',
        reason: '',
    });

    const activeDoctor = doctors.find((d) => String(d.id) === doctorId) ?? doctors[0];

    // Push filter changes to URL
    const applyFilters = (overrides?: {
        doctor_id?: string;
        date?: string;
        status?: string;
        search?: string;
        view?: 'slots' | 'list';
    }) => {
        const nextDoctorId = overrides?.doctor_id !== undefined ? overrides.doctor_id : doctorId;
        const nextDate = overrides?.date !== undefined ? overrides.date : date;
        const nextStatus = overrides?.status !== undefined ? overrides.status : statusFilter;
        const nextSearch = overrides?.search !== undefined ? overrides.search : search;
        const nextView = overrides?.view !== undefined ? overrides.view : viewMode;

        router.get(
            indexAppointmentRoute.url(),
            {
                doctor_id: nextDoctorId === 'all' ? undefined : nextDoctorId,
                date: nextDate || undefined,
                status: nextStatus === 'all' ? undefined : nextStatus,
                search: nextSearch || undefined,
                view: nextView,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const handleDateStep = (days: number) => {
        const current = new Date(date);
        current.setDate(current.getDate() + days);
        const nextDateStr = current.toISOString().split('T')[0];
        setDate(nextDateStr);
        applyFilters({ date: nextDateStr });
    };

    const handleTodayClick = () => {
        const todayStr = new Date().toISOString().split('T')[0];
        setDate(todayStr);
        applyFilters({ date: todayStr });
    };

    // Load available slots dynamically when modal opens or doctor/date changes
    const fetchSlotsForBooking = async (docId: string, bookingDate: string) => {
        if (!docId || !bookingDate) {
return;
}

        setIsLoadingSlots(true);

        try {
            const res = await fetch(
                slotsRoute.url({
                    query: {
                        doctor_id: docId,
                        date: bookingDate,
                    },
                }),
            );

            if (res.ok) {
                const data = await res.json();
                setDynamicSlots(data.slots ?? []);
            }
        } catch (e) {
            console.error('Failed to load slots', e);
        } finally {
            setIsLoadingSlots(false);
        }
    };

    const openBookingModalWithSlot = (slot?: TimeSlot) => {
        const targetDocId = doctorId !== 'all' ? doctorId : (doctors[0]?.id ? String(doctors[0].id) : '');
        setBookForm({
            patient_id: '',
            doctor_id: targetDocId,
            appointment_date: date,
            start_time: slot ? slot.start_time : '',
            end_time: slot ? slot.end_time : '',
            type: 'consultation',
            reason: '',
        });
        setIsBookModalOpen(true);

        if (targetDocId && date) {
            fetchSlotsForBooking(targetDocId, date);
        }
    };

    const handleBookSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        submitBook(storeAppointmentRoute.url(), {
            onSuccess: () => {
                setIsBookModalOpen(false);
                resetBookForm();
            },
        });
    };

    // Quick actions
    const handleCheckIn = (appointmentId: number) => {
        router.post(checkInRoute.url({ appointment: appointmentId }), {}, {
            preserveScroll: true,
        });
    };

    const handleUpdateStatus = (appointmentId: number, newStatus: string) => {
        router.patch(statusAppointmentRoute.url({ appointment: appointmentId }), {
            status: newStatus,
        }, {
            preserveScroll: true,
        });
    };

    const openCancelModal = (apt: AppointmentItem) => {
        setAppointmentToCancel(apt);
        setCancellationReason('');
        setIsCancelModalOpen(true);
    };

    const handleConfirmCancel = () => {
        if (!appointmentToCancel) {
return;
}

        router.patch(
            statusAppointmentRoute.url({ appointment: appointmentToCancel.id }),
            {
                status: 'cancelled',
                cancellation_reason: cancellationReason,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsCancelModalOpen(false);
                    setAppointmentToCancel(null);
                },
            },
        );
    };

    const filteredPatients = patients.filter((p) => {
        if (!patientSearchQuery) {
return true;
}

        const q = patientSearchQuery.toLowerCase();

        return (
            p.full_name.toLowerCase().includes(q) ||
            (p.national_id?.toLowerCase().includes(q) ?? false) ||
            (p.phone && p.phone.toLowerCase().includes(q))
        );
    });

    const getStatusBadge = (st: string) => {
        switch (st) {
            case 'confirmed':
                return <Badge variant="default">{t('appointments.statuses.confirmed')}</Badge>;
            case 'arrived':
                return <Badge className="bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-300 dark:border-sky-800">{t('appointments.statuses.arrived')}</Badge>;
            case 'in_consultation':
                return <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800">{t('appointments.statuses.in_consultation')}</Badge>;
            case 'completed':
                return <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800">{t('appointments.statuses.completed')}</Badge>;
            case 'cancelled':
                return <Badge variant="destructive">{t('appointments.statuses.cancelled')}</Badge>;
            case 'no_show':
                return <Badge variant="secondary">{t('appointments.statuses.no_show')}</Badge>;
            case 'scheduled':
            default:
                return <Badge variant="outline">{t('appointments.statuses.scheduled')}</Badge>;
        }
    };

    const getTypeBadge = (tp: string) => {
        switch (tp) {
            case 'emergency':
                return <Badge variant="destructive" className="text-xs uppercase">{t('appointments.types.emergency')}</Badge>;
            case 'follow_up':
                return <Badge variant="secondary" className="text-xs">{t('appointments.types.follow_up')}</Badge>;
            case 'routine_checkup':
                return <Badge variant="outline" className="text-xs">{t('appointments.types.routine_checkup')}</Badge>;
            case 'consultation':
            default:
                return <Badge variant="secondary" className="text-xs">{t('appointments.types.consultation')}</Badge>;
        }
    };

    return (
        <>
            <Head title={t('appointments.title')} />

            <div className="space-y-6 p-6 lg:p-8">
                {/* Header with main action */}
                <PageHeader
                    title={t('appointments.title')}
                    description={t('appointments.description')}
                    icon={IconCalendarTime}
                >
                    <div className="flex flex-wrap items-center gap-3">
                        <Button
                            variant="default"
                            onClick={() => openBookingModalWithSlot()}
                            className="gap-2 shadow-sm"
                        >
                            <IconCalendarPlus className="h-4 w-4" />
                            {t('appointments.bookAppointment')}
                        </Button>
                    </div>
                </PageHeader>

                {/* Summary Metrics Cards */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                    <StatCard
                        title={t('appointments.todayTotal')}
                        value={stats.today_total}
                        icon={IconCalendar}
                    />
                    <StatCard
                        title={t('appointments.confirmed')}
                        value={stats.today_confirmed}
                        icon={IconCalendarCheck}
                    />
                    <StatCard
                        title={t('appointments.checkedIn')}
                        value={stats.today_arrived}
                        icon={IconUserCheck}
                    />
                    <StatCard
                        title={t('appointments.scheduled')}
                        value={stats.today_scheduled}
                        icon={IconClock}
                    />
                    <StatCard
                        title={t('appointments.completed')}
                        value={stats.today_completed}
                        icon={IconCheck}
                    />
                </div>

                {/* Filter and Control Bar */}
                <Card className="border-border/60 shadow-xs">
                    <CardContent className="p-4 sm:p-5">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            {/* Date Picker & Navigation */}
                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => handleDateStep(-1)}
                                    title="Previous Day"
                                    className="h-9 w-9"
                                >
                                    <IconChevronLeft className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleTodayClick}
                                    className="h-9 px-3 text-xs font-medium"
                                >
                                    {t('appointments.today')}
                                </Button>
                                <Input
                                    type="date"
                                    value={date}
                                    onChange={(e) => {
                                        setDate(e.target.value);
                                        applyFilters({ date: e.target.value });
                                    }}
                                    className="h-9 w-[150px] font-mono text-xs"
                                />
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => handleDateStep(1)}
                                    title="Next Day"
                                    className="h-9 w-9"
                                >
                                    <IconChevronRight className="h-4 w-4" />
                                </Button>
                            </div>

                            {/* Doctor Filter */}
                            <div className="flex flex-wrap items-center gap-3">
                                <div className="w-[200px]">
                                    <Select
                                        value={doctorId}
                                        onValueChange={(val) => {
                                            setDoctorId(val);
                                            applyFilters({ doctor_id: val });
                                        }}
                                    >
                                        <SelectTrigger className="h-9 text-xs">
                                            <SelectValue placeholder={t('appointments.selectDoctor')} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">{t('appointments.allDoctors')}</SelectItem>
                                            {doctors.map((d) => (
                                                <SelectItem key={d.id} value={String(d.id)}>
                                                    {d.name} {d.specialty ? `(${d.specialty})` : ''}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Status Filter */}
                                <div className="w-[160px]">
                                    <Select
                                        value={statusFilter}
                                        onValueChange={(val) => {
                                            setStatusFilter(val);
                                            applyFilters({ status: val });
                                        }}
                                    >
                                        <SelectTrigger className="h-9 text-xs">
                                            <SelectValue placeholder={t('appointments.status')} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">{t('appointments.status')}: All</SelectItem>
                                            <SelectItem value="scheduled">{t('appointments.statuses.scheduled')}</SelectItem>
                                            <SelectItem value="confirmed">{t('appointments.statuses.confirmed')}</SelectItem>
                                            <SelectItem value="arrived">{t('appointments.statuses.arrived')}</SelectItem>
                                            <SelectItem value="completed">{t('appointments.statuses.completed')}</SelectItem>
                                            <SelectItem value="cancelled">{t('appointments.statuses.cancelled')}</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Search Input */}
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        applyFilters({ search });
                                    }}
                                    className="relative flex-1 sm:w-[220px]"
                                >
                                    <IconSearch className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder={t('appointments.searchPlaceholder')}
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="h-9 pl-8 text-xs"
                                    />
                                </form>

                                {/* View Switcher */}
                                <div className="flex items-center rounded-lg border bg-muted/30 p-0.5">
                                    <Button
                                        type="button"
                                        variant={viewMode === 'slots' ? 'secondary' : 'ghost'}
                                        size="sm"
                                        onClick={() => {
                                            setViewMode('slots');
                                            applyFilters({ view: 'slots' });
                                        }}
                                        className="h-8 gap-1.5 px-3 text-xs"
                                    >
                                        <IconCalendarTime className="h-3.5 w-3.5" />
                                        {t('appointments.viewSlots')}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                                        size="sm"
                                        onClick={() => {
                                            setViewMode('list');
                                            applyFilters({ view: 'list' });
                                        }}
                                        className="h-8 gap-1.5 px-3 text-xs"
                                    >
                                        <IconList className="h-3.5 w-3.5" />
                                        {t('appointments.viewList')}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Content View: Slots Grid or List */}
                {viewMode === 'slots' ? (
                    <div className="space-y-4">
                        {/* Selected Doctor Shift Header */}
                        {activeDoctor && (
                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 bg-card p-4 shadow-2xs">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                                        <IconStethoscope className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-foreground">
                                            {activeDoctor.name}
                                        </h3>
                                        <p className="text-xs text-muted-foreground">
                                            {activeDoctor.specialty ?? 'General Physician'} •{' '}
                                            {activeDoctor.shift === 'morning'
                                                ? t('appointments.shiftMorning')
                                                : activeDoctor.shift === 'evening'
                                                  ? t('appointments.shiftEvening')
                                                  : t('appointments.shiftGeneral')}
                                            {activeDoctor.consultation_fee
                                                ? ` • ${t('appointments.consultationFee')}: ${formatCurrency(activeDoctor.consultation_fee)}`
                                                : ''}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="font-mono text-xs">
                                        {date}
                                    </Badge>
                                </div>
                            </div>
                        )}

                        {slots.length === 0 ? (
                            <EmptyState
                                icon={IconCalendarTime}
                                title={t('appointments.noSlotsAvailable')}
                                description={t('appointments.noAppointments')}
                            />
                        ) : (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                {slots.map((slot, idx) => (
                                    <Card
                                        key={idx}
                                        className={cn(
                                            'transition-all border',
                                            slot.is_available
                                                ? 'border-dashed border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/60 dark:bg-emerald-950/10'
                                                : 'border-border/80 bg-card shadow-2xs',
                                        )}
                                    >
                                        <CardContent className="p-4">
                                            {/* Slot Time & Status Header */}
                                            <div className="flex items-center justify-between pb-2 border-b border-border/40">
                                                <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-foreground">
                                                    <IconClock className="h-3.5 w-3.5 text-muted-foreground" />
                                                    {slot.label}
                                                </div>
                                                {slot.is_available ? (
                                                    <Badge variant="outline" className="border-emerald-500/40 text-emerald-600 dark:text-emerald-400 text-[10px]">
                                                        {t('appointments.available')}
                                                    </Badge>
                                                ) : (
                                                    getStatusBadge(slot.appointment?.status ?? 'scheduled')
                                                )}
                                            </div>

                                            {/* Slot Body */}
                                            {slot.is_available ? (
                                                <div className="py-4 text-center">
                                                    <p className="text-xs text-muted-foreground mb-3">
                                                        Slot ready for booking
                                                    </p>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => openBookingModalWithSlot(slot)}
                                                        className="w-full text-xs gap-1 border-emerald-500/30 text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400"
                                                    >
                                                        <IconPlus className="h-3.5 w-3.5" />
                                                        {t('appointments.quickBook')}
                                                    </Button>
                                                </div>
                                            ) : (
                                                <div className="pt-3 space-y-2.5">
                                                    <div>
                                                        <div className="flex items-center justify-between">
                                                            <span className="font-semibold text-sm text-foreground">
                                                                {slot.appointment?.patient_name}
                                                            </span>
                                                            <span className="font-mono text-[10px] text-muted-foreground">
                                                                {slot.appointment?.patient_national_id}
                                                            </span>
                                                        </div>
                                                        {slot.appointment?.patient_phone && (
                                                            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                                                <IconPhone className="h-3 w-3" />
                                                                {slot.appointment.patient_phone}
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="flex items-center justify-between">
                                                        <span className="text-[11px] font-mono text-muted-foreground">
                                                            {slot.appointment?.appointment_number}
                                                        </span>
                                                        {getTypeBadge(slot.appointment?.type ?? 'consultation')}
                                                    </div>

                                                    {slot.appointment?.reason && (
                                                        <p className="text-xs text-muted-foreground line-clamp-1 italic">
                                                            "{slot.appointment.reason}"
                                                        </p>
                                                    )}

                                                    {/* Action Buttons for Booked Slot */}
                                                    <div className="pt-2 flex items-center justify-between gap-1.5 border-t border-border/40">
                                                        {slot.appointment?.status === 'scheduled' && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() =>
                                                                    slot.appointment &&
                                                                    handleUpdateStatus(slot.appointment.id, 'confirmed')
                                                                }
                                                                className="h-7 text-[11px] px-2 text-primary"
                                                            >
                                                                {t('appointments.confirmAppointment')}
                                                            </Button>
                                                        )}

                                                        {['scheduled', 'confirmed'].includes(
                                                            slot.appointment?.status ?? '',
                                                        ) && (
                                                            <Button
                                                                variant="default"
                                                                size="sm"
                                                                onClick={() =>
                                                                    slot.appointment &&
                                                                    handleCheckIn(slot.appointment.id)
                                                                }
                                                                className="h-7 text-[11px] px-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                                                            >
                                                                <IconUserCheck className="h-3.5 w-3.5 mr-1" />
                                                                {t('appointments.checkInPatient')}
                                                            </Button>
                                                        )}

                                                        {slot.appointment?.status === 'arrived' && (
                                                            <Badge variant="secondary" className="text-[10px]">
                                                                In OPD Queue
                                                            </Badge>
                                                        )}

                                                        {/* Status Dropdown Menu */}
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="sm" className="h-7 w-7 p-0 ml-auto">
                                                                    <span className="sr-only">More</span>
                                                                    •••
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end" className="w-44 text-xs">
                                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                                <DropdownMenuItem
                                                                    onClick={() =>
                                                                        slot.appointment &&
                                                                        handleUpdateStatus(slot.appointment.id, 'completed')
                                                                    }
                                                                >
                                                                    Mark Completed
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem
                                                                    onClick={() =>
                                                                        slot.appointment &&
                                                                        handleUpdateStatus(slot.appointment.id, 'no_show')
                                                                    }
                                                                >
                                                                    Mark No-Show
                                                                </DropdownMenuItem>
                                                                <DropdownMenuSeparator />
                                                                <DropdownMenuItem
                                                                    className="text-destructive focus:text-destructive"
                                                                    onClick={() => {
                                                                        const foundApt = appointments.find(
                                                                            (a) => a.id === slot.appointment?.id,
                                                                        );

                                                                        if (foundApt) {
openCancelModal(foundApt);
}
                                                                    }}
                                                                >
                                                                    {t('appointments.cancelAppointment')}
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </div>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    /* Tabular List View */
                    <Card className="border-border/60 shadow-xs">
                        <CardContent className="p-0">
                            {appointments.length === 0 ? (
                                <div className="p-8">
                                    <EmptyState
                                        icon={IconCalendar}
                                        title={t('appointments.noAppointments')}
                                        description="Try adjusting your date, doctor, or status filters."
                                    />
                                </div>
                            ) : (
                                <DataTable>
                                    <DataTableHeader>
                                        <DataTableRow>
                                            <DataTableHead>{t('appointments.appointmentNumber')}</DataTableHead>
                                            <DataTableHead>{t('appointments.patient')}</DataTableHead>
                                            <DataTableHead>{t('appointments.doctor')}</DataTableHead>
                                            <DataTableHead>{t('appointments.dateTime')}</DataTableHead>
                                            <DataTableHead>{t('appointments.type')}</DataTableHead>
                                            <DataTableHead>{t('appointments.status')}</DataTableHead>
                                            <DataTableHead className="text-right">{t('appointments.actions')}</DataTableHead>
                                        </DataTableRow>
                                    </DataTableHeader>
                                    <DataTableBody>
                                        {appointments.map((apt) => (
                                            <DataTableRow key={apt.id}>
                                                <DataTableCell className="font-mono text-xs font-semibold">
                                                    {apt.appointment_number}
                                                </DataTableCell>
                                                <DataTableCell>
                                                    <div className="font-medium text-foreground">
                                                        <Link
                                                            href={showPatientRoute.url(apt.patient.id)}
                                                            className="hover:underline hover:text-primary"
                                                        >
                                                            {apt.patient.full_name}
                                                        </Link>
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {apt.patient.national_id} {apt.patient.phone ? `• ${apt.patient.phone}` : ''}
                                                    </div>
                                                </DataTableCell>
                                                <DataTableCell>
                                                    <div className="font-medium text-foreground">
                                                        {apt.doctor.name}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {apt.doctor.specialty ?? 'General'}
                                                    </div>
                                                </DataTableCell>
                                                <DataTableCell>
                                                    <div className="font-mono text-xs">
                                                        {apt.appointment_date}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {apt.start_time.substring(0, 5)} - {apt.end_time.substring(0, 5)}
                                                    </div>
                                                </DataTableCell>
                                                <DataTableCell>
                                                    {getTypeBadge(apt.type)}
                                                </DataTableCell>
                                                <DataTableCell>
                                                    {getStatusBadge(apt.status)}
                                                </DataTableCell>
                                                <DataTableCell className="text-right">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        {['scheduled', 'confirmed'].includes(apt.status) && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => handleCheckIn(apt.id)}
                                                                className="h-8 text-xs bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-600/20"
                                                            >
                                                                <IconUserCheck className="h-3.5 w-3.5 mr-1" />
                                                                {t('appointments.checkInPatient')}
                                                            </Button>
                                                        )}

                                                        {apt.status === 'scheduled' && (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => handleUpdateStatus(apt.id, 'confirmed')}
                                                                className="h-8 text-xs"
                                                            >
                                                                {t('appointments.confirmAppointment')}
                                                            </Button>
                                                        )}

                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                                                    •••
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end" className="w-40 text-xs">
                                                                <DropdownMenuItem onClick={() => handleUpdateStatus(apt.id, 'completed')}>
                                                                    Mark Completed
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem onClick={() => handleUpdateStatus(apt.id, 'no_show')}>
                                                                    Mark No-Show
                                                                </DropdownMenuItem>
                                                                <DropdownMenuSeparator />
                                                                <DropdownMenuItem
                                                                    className="text-destructive focus:text-destructive"
                                                                    onClick={() => openCancelModal(apt)}
                                                                >
                                                                    {t('appointments.cancelAppointment')}
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </div>
                                                </DataTableCell>
                                            </DataTableRow>
                                        ))}
                                    </DataTableBody>
                                </DataTable>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Modal: Schedule New Appointment */}
            <Dialog open={isBookModalOpen} onOpenChange={setIsBookModalOpen}>
                <DialogContent className="sm:max-w-[550px]">
                    <DialogHeader>
                        <DialogTitle>{t('appointments.modal.title')}</DialogTitle>
                        <DialogDescription>
                            {t('appointments.modal.description')}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleBookSubmit} className="space-y-4 pt-2">
                        {/* Patient Selection */}
                        <div className="space-y-1.5">
                            <Label htmlFor="patient_id">{t('appointments.modal.selectPatient')} *</Label>
                            <Input
                                placeholder={t('appointments.modal.searchPatient')}
                                value={patientSearchQuery}
                                onChange={(e) => setPatientSearchQuery(e.target.value)}
                                className="h-8 text-xs mb-1.5"
                            />
                            <Select
                                value={bookForm.patient_id}
                                onValueChange={(val) => setBookForm('patient_id', val)}
                            >
                                <SelectTrigger id="patient_id" className="h-9 text-xs">
                                    <SelectValue placeholder="-- Select Patient --" />
                                </SelectTrigger>
                                <SelectContent className="max-h-56">
                                    {filteredPatients.map((p) => (
                                        <SelectItem key={p.id} value={String(p.id)}>
                                            {p.full_name} ({p.national_id ?? '—'}) {p.phone ? `• ${p.phone}` : ''}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {bookErrors.patient_id && (
                                <p className="text-xs text-destructive">{bookErrors.patient_id}</p>
                            )}
                        </div>

                        {/* Doctor and Date Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="doctor_id">{t('appointments.modal.selectDoctor')} *</Label>
                                <Select
                                    value={bookForm.doctor_id}
                                    onValueChange={(val) => {
                                        setBookForm('doctor_id', val);
                                        fetchSlotsForBooking(val, bookForm.appointment_date);
                                    }}
                                >
                                    <SelectTrigger id="doctor_id" className="h-9 text-xs">
                                        <SelectValue placeholder="-- Select Doctor --" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {doctors.map((d) => (
                                            <SelectItem key={d.id} value={String(d.id)}>
                                                {d.name} {d.specialty ? `(${d.specialty})` : ''}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {bookErrors.doctor_id && (
                                    <p className="text-xs text-destructive">{bookErrors.doctor_id}</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="appointment_date">{t('appointments.modal.appointmentDate')} *</Label>
                                <Input
                                    id="appointment_date"
                                    type="date"
                                    value={bookForm.appointment_date}
                                    onChange={(e) => {
                                        setBookForm('appointment_date', e.target.value);
                                        fetchSlotsForBooking(bookForm.doctor_id, e.target.value);
                                    }}
                                    className="h-9 text-xs font-mono"
                                />
                                {bookErrors.appointment_date && (
                                    <p className="text-xs text-destructive">{bookErrors.appointment_date}</p>
                                )}
                            </div>
                        </div>

                        {/* Available Slots Picker */}
                        <div className="space-y-1.5">
                            <Label className="text-xs">{t('appointments.modal.timeSlot')} *</Label>
                            <p className="text-[11px] text-muted-foreground">
                                {t('appointments.modal.selectSlotHint')}
                            </p>

                            {isLoadingSlots ? (
                                <div className="p-3 text-center text-xs text-muted-foreground animate-pulse">
                                    Loading slots...
                                </div>
                            ) : dynamicSlots.length === 0 ? (
                                <p className="text-xs text-amber-600 dark:text-amber-400">
                                    {t('appointments.modal.noFreeSlots')}
                                </p>
                            ) : (
                                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1.5 rounded-md border border-border/60 bg-muted/20">
                                    {dynamicSlots.map((s, idx) => {
                                        const isSelected =
                                            bookForm.start_time === s.start_time &&
                                            bookForm.end_time === s.end_time;

                                        return (
                                            <button
                                                key={idx}
                                                type="button"
                                                disabled={!s.is_available}
                                                onClick={() => {
                                                    setBookForm((prev) => ({
                                                        ...prev,
                                                        start_time: s.start_time,
                                                        end_time: s.end_time,
                                                    }));
                                                }}
                                                className={cn(
                                                    'px-2 py-1 rounded text-xs font-mono transition-all',
                                                    !s.is_available &&
                                                        'opacity-40 cursor-not-allowed bg-muted text-muted-foreground line-through',
                                                    s.is_available &&
                                                        !isSelected &&
                                                        'bg-background border border-border/80 hover:border-primary text-foreground',
                                                    isSelected &&
                                                        'bg-primary text-primary-foreground font-semibold shadow-xs',
                                                )}
                                            >
                                                {s.start_time} - {s.end_time}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            {bookErrors.start_time && (
                                <p className="text-xs text-destructive">{bookErrors.start_time}</p>
                            )}
                        </div>

                        {/* Type & Reason */}
                        <div className="space-y-1.5">
                            <Label htmlFor="type">{t('appointments.modal.appointmentType')}</Label>
                            <Select
                                value={bookForm.type}
                                onValueChange={(val) => setBookForm('type', val)}
                            >
                                <SelectTrigger id="type" className="h-9 text-xs">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {types.map((tp) => (
                                        <SelectItem key={tp.value} value={tp.value}>
                                            {tp.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="reason">{t('appointments.modal.reasonNotes')}</Label>
                            <Textarea
                                id="reason"
                                placeholder={t('appointments.modal.reasonPlaceholder')}
                                value={bookForm.reason}
                                onChange={(e) => setBookForm('reason', e.target.value)}
                                rows={2}
                                className="text-xs resize-none"
                            />
                        </div>

                        <DialogFooter className="pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsBookModalOpen(false)}
                            >
                                {t('appointments.modal.cancelBtn')}
                            </Button>
                            <Button
                                type="submit"
                                disabled={isBooking || !bookForm.patient_id || !bookForm.start_time}
                            >
                                {isBooking ? 'Scheduling...' : t('appointments.modal.bookBtn')}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal: Cancel Appointment Confirmation */}
            <Dialog open={isCancelModalOpen} onOpenChange={setIsCancelModalOpen}>
                <DialogContent className="sm:max-w-[420px]">
                    <DialogHeader>
                        <DialogTitle className="text-destructive flex items-center gap-2">
                            <IconAlertCircle className="h-5 w-5" />
                            {t('appointments.cancelModal.title')}
                        </DialogTitle>
                        <DialogDescription>
                            {t('appointments.cancelModal.description')}
                        </DialogDescription>
                    </DialogHeader>

                    {appointmentToCancel && (
                        <div className="space-y-3 py-2">
                            <div className="rounded-lg bg-muted/40 p-3 text-xs space-y-1 border">
                                <div className="font-semibold text-foreground">
                                    {appointmentToCancel.appointment_number} — {appointmentToCancel.patient.full_name}
                                </div>
                                <div className="text-muted-foreground">
                                    {appointmentToCancel.doctor.name} • {appointmentToCancel.appointment_date} at {appointmentToCancel.start_time.substring(0, 5)}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="cancellation_reason">{t('appointments.cancelModal.reasonLabel')}</Label>
                                <Input
                                    id="cancellation_reason"
                                    placeholder={t('appointments.cancelModal.reasonPlaceholder')}
                                    value={cancellationReason}
                                    onChange={(e) => setCancellationReason(e.target.value)}
                                    className="text-xs"
                                />
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsCancelModalOpen(false)}
                        >
                            {t('appointments.cancelModal.keepAppointment')}
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleConfirmCancel}
                        >
                            {t('appointments.cancelModal.confirmCancel')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
