import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    IconAlertCircle,
    IconBuildingHospital,
    IconCheck,
    IconClock,
    IconClipboardCheck,
    IconClipboardList,
    IconCoin,
    IconCopy,
    IconFilter,
    IconFlask,
    IconHelpCircle,
    IconKey,
    IconPill,
    IconPlus,
    IconPrinter,
    IconReceipt,
    IconSearch,
    IconSparkles,
    IconStethoscope,
    IconTrendingUp,
    IconUserCheck,
    IconUserPlus,
    IconUsers,
    IconWallet,
} from '@tabler/icons-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { RegisterPatientModal } from '@/components/register-patient-modal';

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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { StatusBadge } from '@/components/ui/status-badge';
import { Textarea } from '@/components/ui/textarea';
import type { PushNotification } from '@/hooks/use-notification-polling';
import { useNotificationPolling } from '@/hooks/use-notification-polling';
import { useI18n } from '@/i18n';
import { cn, formatCurrency } from '@/lib/utils';
import { reception } from '@/routes/dashboards';
import { howToUse } from '@/routes/dashboards/reception';
import { store as storeDoctorRoute } from '@/routes/dashboards/reception/doctors';
import { store as storeExpenseRoute } from '@/routes/expenses';
import { index as financeRoute } from '@/routes/finance';
import { paymentChecks as paymentChecksRoute } from '@/routes/invoices';

interface InvoiceItem {
    id: number;
    description: string;
    quantity: number;
    unit_price: number;
    total_price: number;
}

interface Invoice {
    id: number;
    patient: { full_name: string };
    invoice_number: string;
    total_amount: string | number;
    paid_amount: string | number;
    status: string;
    items?: InvoiceItem[];
}

interface ChartData {
    labels: string[];
    patients: number[];
    visits: number[];
    revenue: number[];
}

interface Doctor {
    id: number;
    name: string;
    specialty: string | null;
    shift: string | null;
    consultation_fee: number;
    phone: string | null;
    waiting_count?: number;
    in_progress_count?: number;
}

interface QueueItem {
    id: number;
    patient_id: number;
    patient_name: string;
    patient_phone: string | null;
    service_type: string;
    status: string;
    doctor_id: number | null;
    doctor_name: string | null;
    doctor_specialty: string | null;
    complaint: string | null;
    checked_in_at: string;
    checked_in_time: string;
    checked_in_at_diff: string;
}

interface LabPayment {
    id: number;
    name: string;
    visit: {
        id: number;
        patient: { full_name: string };
    };
    invoice: {
        id: number;
        invoice_number: string;
        total_amount: string | number;
        paid_amount: string | number;
        status: string;
    };
}

interface SelectOption {
    value: string;
    label: string;
}

interface CategoryOption {
    value: string;
    label: string;
}

interface NewDoctorCredentials {
    doctorCreated?: boolean;
    doctorEmail?: string;
    doctorPassword?: string;
    doctorName?: string;
}

interface AvailablePatient {
    id: number;
    full_name: string;
    phone: string | null;
    national_id: string | null;
}

interface Props {
    period: string;
    stats: {
        total_check_ins: number;
        waiting_patients: number;
        in_progress_patients?: number;
        emergency_today?: number;
        new_registrations: number;
    };
    patientCounts: {
        today: number;
        week: number;
        month: number;
    };
    revenue: number;
    revenueBreakdown: {
        visits: number;
        pharmacy: number;
        lab: number;
    };
    topDoctor: { name: string; visits: number } | null;
    topMedicine?: { name: string; quantity: number } | null;
    charts: ChartData;
    activeQueue?: QueueItem[];
    totalUnpaidAmount?: number;
    availablePatients?: AvailablePatient[];
    activeDoctorsCount?: number;
    pendingPayments: Invoice[];
    pendingPrescriptionPayments: Invoice[];
    pendingLabPayments: LabPayment[];
    recentPayments: Invoice[];
    unpaidPaymentsCount: number;
    expenseCategories: CategoryOption[];
    doctors: Doctor[];
    specialties: SelectOption[];
    shifts: SelectOption[];
    newDoctorCredentials: NewDoctorCredentials;
}

type Period = 'daily' | 'weekly' | 'monthly';

function usePeriodLabels(): Record<Period, string> {
    const { t } = useI18n();

    return {
        daily: t('dashboard.reception.periods.today'),
        weekly: t('dashboard.reception.periods.thisWeek'),
        monthly: t('dashboard.reception.periods.thisMonth'),
    };
}

function usePeriodChartLabels(): Record<Period, string> {
    const { t } = useI18n();

    return {
        daily: t('dashboard.reception.chartLabels.daily'),
        weekly: t('dashboard.reception.chartLabels.weekly'),
        monthly: t('dashboard.reception.chartLabels.monthly'),
    };
}

function ProgressBar({
    value,
    max,
    className,
}: {
    value: number;
    max: number;
    className?: string;
}) {
    const percentage = max > 0 ? (value / max) * 100 : 0;

    return (
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted/60 p-0.5 shadow-inner">
            <div
                className={cn('h-full rounded-full transition-all duration-700 ease-out', className)}
                style={{ width: `${percentage}%` }}
            />
        </div>
    );
}

function PeriodToggle({ value }: { value: Period }) {
    const { t } = useI18n();

    function handleChange(next: string) {
        if (!next || next === value) {
            return;
        }

        router.get(
            reception.url(),
            { period: next },
            { preserveState: true, preserveScroll: true },
        );
    }

    const options: Period[] = ['daily', 'weekly', 'monthly'];

    return (
        <div className="inline-flex rounded-xl border border-white/40 bg-card/60 p-1 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-900/60">
            {options.map((opt) => {
                const isActive = value === opt;

                return (
                    <button
                        key={opt}
                        type="button"
                        onClick={() => handleChange(opt)}
                        className={cn(
                            'relative rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all duration-200',
                            isActive
                                ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md shadow-sky-500/25 ring-1 ring-white/30'
                                : 'text-muted-foreground hover:bg-white/40 hover:text-foreground dark:hover:bg-white/5'
                        )}
                    >
                        {t(`dashboard.reception.periods.${opt}`)}
                    </button>
                );
            })}
        </div>
    );
}

function combineChartData(charts: ChartData) {
    return charts.labels.map((label, index) => ({
        label,
        patients: charts.patients[index] ?? 0,
        visits: charts.visits[index] ?? 0,
        revenue: charts.revenue[index] ?? 0,
    }));
}

function Glass3DStatCard({
    title,
    value,
    description,
    icon: Icon,
    color = 'sky',
    isAlert = false,
    className,
}: {
    title: string;
    value: string | number;
    description?: string;
    icon: React.ElementType;
    color?: 'amber' | 'rose' | 'sky' | 'emerald' | 'violet';
    isAlert?: boolean;
    className?: string;
}) {
    const colorStyles = {
        amber: {
            bg: 'from-amber-500/15 via-amber-500/5 to-transparent',
            border: 'border-amber-500/40 dark:border-amber-500/20',
            glow: 'shadow-[0_12px_32px_rgba(245,158,11,0.12)] hover:shadow-[0_20px_40px_rgba(245,158,11,0.25)]',
            iconBg: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 shadow-xs shadow-amber-500/20',
            badgeBg: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/20',
        },
        rose: {
            bg: 'from-rose-500/15 via-rose-500/5 to-transparent',
            border: 'border-rose-500/40 dark:border-rose-500/25',
            glow: 'shadow-[0_12px_32px_rgba(244,63,94,0.15)] hover:shadow-[0_20px_40px_rgba(244,63,94,0.3)]',
            iconBg: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 shadow-xs shadow-rose-500/20',
            badgeBg: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/20',
        },
        sky: {
            bg: 'from-sky-500/15 via-sky-500/5 to-transparent',
            border: 'border-sky-500/40 dark:border-sky-500/20',
            glow: 'shadow-[0_12px_32px_rgba(14,165,233,0.12)] hover:shadow-[0_20px_40px_rgba(14,165,233,0.25)]',
            iconBg: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/30 shadow-xs shadow-sky-500/20',
            badgeBg: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/20',
        },
        emerald: {
            bg: 'from-emerald-500/15 via-emerald-500/5 to-transparent',
            border: 'border-emerald-500/40 dark:border-emerald-500/20',
            glow: 'shadow-[0_12px_32px_rgba(16,185,129,0.12)] hover:shadow-[0_20px_40px_rgba(16,185,129,0.25)]',
            iconBg: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shadow-xs shadow-emerald-500/20',
            badgeBg: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20',
        },
        violet: {
            bg: 'from-violet-500/15 via-violet-500/5 to-transparent',
            border: 'border-violet-500/40 dark:border-violet-500/20',
            glow: 'shadow-[0_12px_32px_rgba(139,92,246,0.12)] hover:shadow-[0_20px_40px_rgba(139,92,246,0.25)]',
            iconBg: 'bg-violet-500/15 text-violet-600 dark:text-violet-400 border border-violet-500/30 shadow-xs shadow-violet-500/20',
            badgeBg: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/20',
        },
    };

    const s = colorStyles[color];

    return (
        <div
            className={cn(
                'group relative overflow-hidden rounded-2xl border bg-gradient-to-br backdrop-blur-2xl p-5 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.01]',
                'bg-white/70 dark:bg-slate-900/65',
                s.bg,
                s.border,
                s.glow,
                isAlert && 'ring-2 ring-rose-500/50 animate-pulse',
                className
            )}
        >
            {/* Top specular highlight reflection line */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent dark:via-white/20" />

            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/90">
                        {title}
                    </p>
                    <h3 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                        {value}
                    </h3>
                    {description && (
                        <div className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium', s.badgeBg)}>
                            {description}
                        </div>
                    )}
                </div>
                <div
                    className={cn(
                        'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3',
                        s.iconBg
                    )}
                >
                    <Icon className="h-6 w-6" />
                </div>
            </div>
        </div>
    );
}

export default function ReceptionDashboard({
    period,
    stats,
    patientCounts,
    revenue,
    revenueBreakdown,
    topDoctor,
    charts,
    activeQueue = [],
    totalUnpaidAmount = 0,
    availablePatients = [],
    activeDoctorsCount = 0,
    pendingPayments,
    pendingPrescriptionPayments,
    pendingLabPayments,
    recentPayments,
    unpaidPaymentsCount,
    expenseCategories,
    doctors,
    specialties,
    shifts,
    newDoctorCredentials,
}: Props) {
    const { t, dir, locale } = useI18n();
    const isRtl = dir === 'rtl';
    const periodLabels = usePeriodLabels();
    const periodChartLabels = usePeriodChartLabels();
    const totalBreakdown =
        revenueBreakdown.visits +
        revenueBreakdown.pharmacy +
        revenueBreakdown.lab;
    const currentPeriod = period as Period;
    const trendLabel = periodLabels[currentPeriod];
    const chartData = combineChartData(charts);
    const hasAnyChartData = chartData.some((point) => point.patients > 0 || point.visits > 0);
    const hasRevenueChartData = chartData.some((point) => point.revenue > 0);

    const formatSpecialty = useCallback(
        (specialty: string | null | undefined): string => {
            if (!specialty) {
return t('dashboard.reception.generalPractice');
}

            const key = specialty.toLowerCase().replace(/[-\s]/g, '_');
            const translated = t(`specialties.${key}`);

            if (translated && translated !== `specialties.${key}`) {
                return translated;
            }

            const found = specialties.find((s) => s.value === specialty);

            return found?.label ?? specialty.replace(/_/g, ' ');
        },
        [t, specialties],
    );

    const formatShift = useCallback(
        (shift: string | null | undefined): string => {
            if (!shift) {
return t('dashboard.reception.fullDay');
}

            const key = shift.toLowerCase().replace(/[-\s]/g, '_');
            const translated = t(`shifts.${key}`);

            if (translated && translated !== `shifts.${key}`) {
                return translated;
            }

            const found = shifts.find((s) => s.value === shift);

            return found?.label ?? shift;
        },
        [t, shifts],
    );

    const formatCategory = useCallback(
        (category: string | null | undefined): string => {
            if (!category) {
return '';
}

            const key = category.toLowerCase().replace(/[-\s]/g, '_');
            const translated = t(`expenseCategories.${key}`);

            if (translated && translated !== `expenseCategories.${key}`) {
                return translated;
            }

            const found = expenseCategories.find((c) => c.value === category);

            return found?.label ?? category;
        },
        [t, expenseCategories],
    );

    // State Modals
    const [registerPatientOpen, setRegisterPatientOpen] = useState(false);
    const [quickCheckInOpen, setQuickCheckInOpen] = useState(false);
    const [preselectedDoctorId, setPreselectedDoctorId] = useState<string>('');
    const [addDoctorOpen, setAddDoctorOpen] = useState(false);
    const [credsOpen, setCredsOpen] = useState(false);
    const [creds, setCreds] = useState<NewDoctorCredentials>({});
    const [addExpenseOpen, setAddExpenseOpen] = useState(false);

    // Queue filter state
    const [queueFilter, setQueueFilter] = useState<'all' | 'emergency' | 'waiting' | 'in-progress' | 'completed'>('all');
    const [queueSearch, setQueueSearch] = useState('');

    // Cashier state
    const [cashierTab, setCashierTab] = useState<'all' | 'prescriptions' | 'lab' | 'recent'>('all');
    const [cashierSearch, setCashierSearch] = useState('');

    // Quick Check-In Form
    const {
        data: checkInData,
        setData: setCheckInData,
        post: postCheckIn,
        processing: checkInProcessing,
        errors: checkInErrors,
        reset: resetCheckIn,
    } = useForm({
        patient_id: '',
        doctor_id: '',
        service_type: 'doctor_visit',
        complaint: '',
    });

    // Add Doctor Form
    const {
        data: doctorData,
        setData: setDoctorData,
        post: postDoctor,
        processing: doctorProcessing,
        errors: doctorErrors,
        reset: resetDoctor,
    } = useForm({
        name: '',
        specialty: '',
        shift: '',
        phone: '',
        license_number: '',
        consultation_fee: '',
        share_percentage: '',
        email: '',
        password: '',
    });

    // Add Expense Form
    const {
        data: expenseData,
        setData: setExpenseData,
        post: postExpense,
        processing: expenseProcessing,
        errors: expenseErrors,
        reset: resetExpense,
    } = useForm({
        title: '',
        category: '',
        amount: '',
        description: '',
        spent_at: new Date().toISOString().split('T')[0],
    });

    useEffect(() => {
        if (newDoctorCredentials.doctorCreated) {
            setCreds(newDoctorCredentials);
            setCredsOpen(true);
        }
    }, [newDoctorCredentials]);

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);

        if (urlParams.get('register') === '1') {
            setRegisterPatientOpen(true);
        }
    }, []);

    function handleQuickCheckInSubmit(e: React.FormEvent) {
        e.preventDefault();
        postCheckIn('/dashboards/reception/check-in', {
            preserveScroll: true,
            onSuccess: () => {
                resetCheckIn();
                setQuickCheckInOpen(false);
            },
        });
    }

    function openQuickCheckIn(doctorId?: number) {
        if (doctorId) {
            setCheckInData('doctor_id', String(doctorId));
            setPreselectedDoctorId(String(doctorId));
        } else {
            setCheckInData('doctor_id', '');
            setPreselectedDoctorId('');
        }

        setQuickCheckInOpen(true);
    }

    function handleAddDoctor(e: React.FormEvent) {
        e.preventDefault();
        postDoctor(storeDoctorRoute.url(), {
            onSuccess: () => {
                resetDoctor();
                setAddDoctorOpen(false);
            },
        });
    }

    function handleAddExpense(e: React.FormEvent) {
        e.preventDefault();
        postExpense(storeExpenseRoute.url(), {
            onSuccess: () => {
                resetExpense();
                setAddExpenseOpen(false);
            },
        });
    }

    function copyToClipboard(text: string) {
        navigator.clipboard.writeText(text);
    }

    function updateQueueStatus(visitId: number, status: 'in-progress' | 'completed' | 'cancelled') {
        router.post(
            `/dashboards/reception/queue/${visitId}/status`,
            { status },
            { preserveScroll: true },
        );
    }

    const handleNotification = useCallback((n: PushNotification) => {
        if (n.data.title === 'Prescription Payment') {
            router.reload({
                only: ['pendingPrescriptionPayments', 'pendingPayments', 'recentPayments', 'unpaidPaymentsCount', 'totalUnpaidAmount'],
                preserveScroll: true,
                preserveState: true,
            });
        } else if (n.data.title === 'Laboratory Bill') {
            router.reload({
                only: ['pendingLabPayments', 'pendingPayments', 'recentPayments', 'unpaidPaymentsCount', 'totalUnpaidAmount'],
                preserveScroll: true,
                preserveState: true,
            });
        } else {
            router.reload({
                only: ['activeQueue', 'stats', 'pendingPayments', 'unpaidPaymentsCount'],
                preserveScroll: true,
                preserveState: true,
            });
        }
    }, []);

    useNotificationPolling({
        onNotification: handleNotification,
    });

    function payInvoice(id: number, amount: number) {
        router.post(
            `/invoices/${id}/pay`,
            { amount },
            {
                preserveScroll: true,
                onSuccess: () => {
                    window.open(`/invoices/${id}/receipt`, '_blank');
                },
            },
        );
    }

    // Filtered Queue
    const filteredQueue = useMemo(() => {
        return activeQueue.filter((item) => {
            const matchesFilter =
                queueFilter === 'all'
                    ? true
                    : queueFilter === 'emergency'
                    ? item.service_type === 'emergency'
                    : item.status === queueFilter;

            const matchesSearch = queueSearch
                ? item.patient_name.toLowerCase().includes(queueSearch.toLowerCase()) ||
                  (item.patient_phone && item.patient_phone.includes(queueSearch)) ||
                  (item.doctor_name && item.doctor_name.toLowerCase().includes(queueSearch.toLowerCase()))
                : true;

            return matchesFilter && matchesSearch;
        });
    }, [activeQueue, queueFilter, queueSearch]);

    // Cashier filtered items
    const filteredPrescriptions = useMemo(() => {
        if (!cashierSearch) {
return pendingPrescriptionPayments;
}

        const q = cashierSearch.toLowerCase();

        return pendingPrescriptionPayments.filter(
            (p) => p.invoice_number.toLowerCase().includes(q) || p.patient.full_name.toLowerCase().includes(q)
        );
    }, [pendingPrescriptionPayments, cashierSearch]);

    const filteredLabBills = useMemo(() => {
        if (!cashierSearch) {
return pendingLabPayments;
}

        const q = cashierSearch.toLowerCase();

        return pendingLabPayments.filter(
            (l) => l.invoice.invoice_number.toLowerCase().includes(q) || l.visit.patient.full_name.toLowerCase().includes(q)
        );
    }, [pendingLabPayments, cashierSearch]);

    const filteredPendingGeneral = useMemo(() => {
        if (!cashierSearch) {
return pendingPayments;
}

        const q = cashierSearch.toLowerCase();

        return pendingPayments.filter(
            (i) => i.invoice_number.toLowerCase().includes(q) || i.patient.full_name.toLowerCase().includes(q)
        );
    }, [pendingPayments, cashierSearch]);

    const filteredRecent = useMemo(() => {
        if (!cashierSearch) {
return recentPayments;
}

        const q = cashierSearch.toLowerCase();

        return recentPayments.filter(
            (r) => r.invoice_number.toLowerCase().includes(q) || r.patient.full_name.toLowerCase().includes(q)
        );
    }, [recentPayments, cashierSearch]);

    const emergencyWaitingCount = useMemo(() => {
        return activeQueue.filter((q) => q.service_type === 'emergency' && q.status === 'waiting').length;
    }, [activeQueue]);

    return (
        <div className="relative isolate min-h-screen pb-12">
            <Head title={t('dashboard.reception.title')} />

            {/* =========================================================================
                AMBIENT DYNAMIC BACKGROUND (Soft, GPU-accelerated floating mesh orbs)
               ========================================================================= */}
            <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
                {/* Glowing Sky/Cyan Orb */}
                <div className="animate-orb-1 absolute -top-[12%] -start-[8%] h-[580px] w-[580px] rounded-full bg-gradient-to-br from-cyan-400/20 via-sky-500/15 to-transparent blur-[120px] dark:from-cyan-500/15 dark:via-blue-600/10" />

                {/* Glowing Indigo/Blue Orb */}
                <div className="animate-orb-2 absolute top-[30%] -end-[12%] h-[640px] w-[640px] rounded-full bg-gradient-to-tr from-indigo-500/18 via-purple-500/12 to-transparent blur-[130px] dark:from-indigo-600/15 dark:via-purple-700/10" />

                {/* Glowing Emerald/Mint Orb */}
                <div className="animate-orb-3 absolute -bottom-[12%] start-[15%] h-[520px] w-[520px] rounded-full bg-gradient-to-r from-emerald-400/16 via-teal-500/10 to-transparent blur-[110px] dark:from-emerald-500/12 dark:via-teal-600/08" />

                {/* Glowing Violet Center Accent */}
                <div className="animate-orb-4 absolute top-[62%] start-[38%] h-[480px] w-[480px] rounded-full bg-gradient-to-bl from-violet-400/15 via-fuchsia-500/10 to-transparent blur-[120px] dark:from-violet-600/10 dark:via-fuchsia-900/08" />

                {/* Subtle Modern Grid Overlay */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:32px_32px] opacity-60" />
            </div>

            {/* =========================================================================
                HERO COMMAND BAR: 3D Frosted Glass Header
               ========================================================================= */}
            <div className="relative mb-6 overflow-hidden rounded-3xl border border-white/60 bg-gradient-to-b from-white/80 via-white/65 to-white/45 p-6 shadow-[0_16px_40px_rgba(0,0,0,0.06)] backdrop-blur-2xl transition-all dark:border-white/10 dark:from-slate-900/80 dark:via-slate-900/65 dark:to-slate-950/45 dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] md:p-8">
                {/* Top specular edge shimmer */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white dark:via-white/20 to-transparent" />

                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/30 ring-1 ring-white/40">
                            <IconBuildingHospital className="h-7 w-7" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2.5">
                                <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                                    {t('dashboard.reception.title')}
                                </h1>
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                                    {t('dashboard.reception.liveBadge')}
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                                {t('dashboard.reception.description')}
                            </p>
                        </div>
                    </div>

                    {/* Controls & Quick Actions */}
                    <div className="flex flex-wrap items-center gap-2.5">
                        <PeriodToggle value={currentPeriod} />

                        <Button
                            size="sm"
                            className="h-9 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 font-semibold text-white shadow-md shadow-emerald-500/25 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-emerald-500/35 ring-1 ring-white/30"
                            onClick={() => openQuickCheckIn()}
                        >
                            <IconSparkles className="me-1.5 h-4 w-4" />
                            {t('dashboard.reception.quickCheckIn')}
                        </Button>

                        <Button
                            size="sm"
                            className="h-9 rounded-xl bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 px-4 font-semibold text-white shadow-md shadow-sky-500/25 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-sky-500/35 ring-1 ring-white/30"
                            onClick={() => setRegisterPatientOpen(true)}
                        >
                            <IconUserPlus className="me-1.5 h-4 w-4" />
                            {t('dashboard.reception.registerPatient')}
                        </Button>

                        <Button
                            variant="outline"
                            size="sm"
                            className="h-9 rounded-xl border-white/40 bg-white/60 backdrop-blur-md shadow-xs transition-all hover:scale-[1.02] hover:bg-white/90 dark:border-white/10 dark:bg-slate-800/60"
                            onClick={() => setAddExpenseOpen(true)}
                        >
                            <IconReceipt className="me-1.5 h-4 w-4 text-violet-500" />
                            {t('dashboard.reception.addExpense')}
                        </Button>

                        <Button
                            variant="outline"
                            size="sm"
                            className="h-9 rounded-xl border-white/40 bg-white/60 backdrop-blur-md shadow-xs transition-all hover:scale-[1.02] hover:bg-white/90 dark:border-white/10 dark:bg-slate-800/60"
                            onClick={() => setAddDoctorOpen(true)}
                        >
                            <IconStethoscope className="me-1.5 h-4 w-4 text-sky-500" />
                            {t('dashboard.reception.addDoctor')}
                        </Button>
                    </div>
                </div>
            </div>

            {/* =========================================================================
                TOP 5 3D GLASS STAT CARDS
               ========================================================================= */}
            <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <Glass3DStatCard
                    title={t('dashboard.reception.waitingPatients')}
                    value={stats.waiting_patients}
                    description={t('dashboard.reception.currentQueue')}
                    icon={IconClock}
                    color="amber"
                />

                <Glass3DStatCard
                    title={t('dashboard.reception.emergencyToday')}
                    value={stats.emergency_today ?? emergencyWaitingCount}
                    description={
                        emergencyWaitingCount > 0
                            ? `${emergencyWaitingCount} ${t('dashboard.reception.filterWaiting')}`
                            : t('dashboard.reception.zeroUrgentCases')
                    }
                    icon={IconAlertCircle}
                    color="rose"
                    isAlert={emergencyWaitingCount > 0}
                />

                <Glass3DStatCard
                    title={t('dashboard.reception.inConsultation')}
                    value={stats.in_progress_patients ?? 0}
                    description={`${activeDoctorsCount || doctors.length} ${t('dashboard.reception.onDuty')}`}
                    icon={IconStethoscope}
                    color="sky"
                />

                <Glass3DStatCard
                    title={t('dashboard.reception.totalCheckIns')}
                    value={stats.total_check_ins}
                    description={trendLabel}
                    icon={IconCheck}
                    color="emerald"
                />

                <Glass3DStatCard
                    title={t('dashboard.reception.totalOutstanding')}
                    value={formatCurrency(totalUnpaidAmount)}
                    description={`${unpaidPaymentsCount} ${t('dashboard.reception.allPending')}`}
                    icon={IconCoin}
                    color="violet"
                />
            </div>

            {/* =========================================================================
                INTERACTIVE GLASS QUICK DOCK STRIP
               ========================================================================= */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/50 bg-white/60 p-3 shadow-[0_8px_24px_rgba(0,0,0,0.03)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/60">
                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        size="sm"
                        variant="outline"
                        asChild
                        className="h-8 rounded-xl border-white/40 bg-white/70 shadow-xs hover:bg-white hover:scale-105 transition-all dark:border-white/10 dark:bg-slate-800/70"
                    >
                        <Link href="/patients">
                            <IconClipboardList className="me-1.5 h-4 w-4 text-sky-500" />
                            {t('dashboard.reception.patientRecords')}
                        </Link>
                    </Button>
                    <Button
                        size="sm"
                        variant="outline"
                        asChild
                        className="h-8 rounded-xl border-white/40 bg-white/70 shadow-xs hover:bg-white hover:scale-105 transition-all dark:border-white/10 dark:bg-slate-800/70"
                    >
                        <Link href="/visits">
                            <IconSearch className="me-1.5 h-4 w-4 text-blue-500" />
                            {t('dashboard.reception.searchVisitor')}
                        </Link>
                    </Button>
                    <Button
                        size="sm"
                        variant="outline"
                        asChild
                        className="h-8 rounded-xl border-white/40 bg-white/70 shadow-xs hover:bg-white hover:scale-105 transition-all dark:border-white/10 dark:bg-slate-800/70"
                    >
                        <Link href={paymentChecksRoute()}>
                            <IconClipboardCheck className="me-1.5 h-4 w-4 text-emerald-500" />
                            {t('dashboard.reception.paymentChecks')}
                        </Link>
                    </Button>
                    <Button
                        size="sm"
                        variant="outline"
                        asChild
                        className="h-8 rounded-xl border-white/40 bg-white/70 shadow-xs hover:bg-white hover:scale-105 transition-all dark:border-white/10 dark:bg-slate-800/70"
                    >
                        <Link href={financeRoute()}>
                            <IconWallet className="me-1.5 h-4 w-4 text-violet-500" />
                            {t('dashboard.reception.finance')}
                        </Link>
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        asChild
                        className="h-8 rounded-xl text-muted-foreground hover:bg-white/50 hover:text-foreground dark:hover:bg-white/5"
                    >
                        <Link href={howToUse()}>
                            <IconHelpCircle className="me-1.5 h-4 w-4" />
                            {t('nav.howToUse')}
                        </Link>
                    </Button>
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <span className="relative flex h-2.5 w-2.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    </span>
                    <span>{t('dashboard.reception.triageStreamActive')}</span>
                </div>
            </div>


            {/* =========================================================================
                SECTION 1: LIVE PATIENT QUEUE & TRIAGE MONITOR (3D Glass Panel)
               ========================================================================= */}
            <div className="mb-6 overflow-hidden rounded-3xl border border-sky-500/30 bg-white/75 shadow-[0_16px_40px_rgba(0,0,0,0.05)] backdrop-blur-2xl transition-all dark:border-sky-500/20 dark:bg-slate-900/75 dark:shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
                {/* Header Strip */}
                <div className="border-b border-border/40 bg-gradient-to-r from-sky-500/10 via-transparent to-transparent p-5 sm:p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/30">
                                    <IconUsers className="h-5 w-5" />
                                </div>
                                <h2 className="text-lg font-bold tracking-tight text-foreground">
                                    {t('dashboard.reception.liveQueue')}
                                </h2>
                                <span className="rounded-full bg-sky-500/15 px-3 py-0.5 text-xs font-bold text-sky-700 dark:text-sky-300 border border-sky-500/30">
                                    {activeQueue.length}
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                                {t('dashboard.reception.queueSubtitle')}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <div className="relative min-w-[220px]">
                                <IconSearch className="absolute start-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    value={queueSearch}
                                    onChange={(e) => setQueueSearch(e.target.value)}
                                    placeholder={t('dashboard.reception.searchPatient')}
                                    className="h-9 rounded-xl border-white/50 bg-white/70 ps-9 text-xs backdrop-blur-md dark:border-white/10 dark:bg-slate-800/70"
                                />
                            </div>
                            <Button
                                size="sm"
                                onClick={() => openQuickCheckIn()}
                                className="h-9 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 font-semibold text-white shadow-md shadow-sky-500/25 ring-1 ring-white/30 hover:scale-105 transition-all"
                            >
                                <IconUserPlus className="me-1.5 h-4 w-4" />
                                {t('dashboard.reception.quickCheckIn')}
                            </Button>
                        </div>
                    </div>

                    {/* Filter Pills */}
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setQueueFilter('all')}
                            className={cn(
                                'rounded-xl px-3 py-1.5 text-xs font-semibold transition-all',
                                queueFilter === 'all'
                                    ? 'bg-sky-500 text-white shadow-md shadow-sky-500/30 ring-1 ring-white/30'
                                    : 'border border-border/60 bg-white/50 text-muted-foreground hover:bg-white dark:bg-slate-800/50'
                            )}
                        >
                            {t('dashboard.reception.filterAll')} ({activeQueue.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setQueueFilter('emergency')}
                            className={cn(
                                'rounded-xl px-3 py-1.5 text-xs font-semibold transition-all',
                                queueFilter === 'emergency'
                                    ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30 ring-1 ring-white/30'
                                    : 'border border-border/60 bg-white/50 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:bg-slate-800/50'
                            )}
                        >
                            🚨 {t('dashboard.reception.filterEmergency')} (
                            {activeQueue.filter((q) => q.service_type === 'emergency').length}
                            )
                        </button>
                        <button
                            type="button"
                            onClick={() => setQueueFilter('waiting')}
                            className={cn(
                                'rounded-xl px-3 py-1.5 text-xs font-semibold transition-all',
                                queueFilter === 'waiting'
                                    ? 'bg-amber-500 text-white shadow-md shadow-amber-500/30 ring-1 ring-white/30'
                                    : 'border border-border/60 bg-white/50 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:bg-slate-800/50'
                            )}
                        >
                            ⏳ {t('dashboard.reception.filterWaiting')} (
                            {activeQueue.filter((q) => q.status === 'waiting').length}
                            )
                        </button>
                        <button
                            type="button"
                            onClick={() => setQueueFilter('in-progress')}
                            className={cn(
                                'rounded-xl px-3 py-1.5 text-xs font-semibold transition-all',
                                queueFilter === 'in-progress'
                                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 ring-1 ring-white/30'
                                    : 'border border-border/60 bg-white/50 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:bg-slate-800/50'
                            )}
                        >
                            🩺 {t('dashboard.reception.filterInProgress')} (
                            {activeQueue.filter((q) => q.status === 'in-progress').length}
                            )
                        </button>
                        <button
                            type="button"
                            onClick={() => setQueueFilter('completed')}
                            className={cn(
                                'rounded-xl px-3 py-1.5 text-xs font-semibold transition-all',
                                queueFilter === 'completed'
                                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 ring-1 ring-white/30'
                                    : 'border border-border/60 bg-white/50 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:bg-slate-800/50'
                            )}
                        >
                            ✅ {t('dashboard.reception.filterCompleted')} (
                            {activeQueue.filter((q) => q.status === 'completed').length}
                            )
                        </button>
                    </div>
                </div>

                {/* Queue Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="border-b border-border/40 bg-muted/30 text-xs font-bold uppercase tracking-wider text-muted-foreground/80">
                            <tr>
                                <th className="px-5 py-3.5 text-start">{t('dashboard.reception.queueToken')}</th>
                                <th className="px-5 py-3.5 text-start">{t('dashboard.reception.patient')}</th>
                                <th className="px-5 py-3.5 text-start">{t('patients.create.serviceType')}</th>
                                <th className="px-5 py-3.5 text-start">{t('dashboard.reception.assignedDoctor')}</th>
                                <th className="px-5 py-3.5 text-start">{t('dashboard.reception.complaintInput')}</th>
                                <th className="px-5 py-3.5 text-start">{t('dashboard.reception.waitTime')}</th>
                                <th className="px-5 py-3.5 text-start">{t('dashboard.reception.status')}</th>
                                <th className="px-5 py-3.5 text-end">{t('dashboard.reception.action')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40">
                            {filteredQueue.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="py-14 text-center text-muted-foreground">
                                        <div className="flex flex-col items-center justify-center gap-2.5">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted/60">
                                                <IconUsers className="h-6 w-6 text-muted-foreground/40" />
                                            </div>
                                            <p className="font-semibold">{t('dashboard.reception.queueEmpty')}</p>
                                            <p className="text-xs">{t('dashboard.reception.queueEmptyDescription')}</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                            {filteredQueue.map((item) => (
                                <tr
                                    key={item.id}
                                    className={cn(
                                        'group transition-colors hover:bg-white/80 dark:hover:bg-slate-800/60',
                                        item.service_type === 'emergency' &&
                                            item.status === 'waiting' &&
                                            'bg-rose-500/10 dark:bg-rose-950/30'
                                    )}
                                >
                                    <td className="px-5 py-4 font-mono text-xs font-bold text-muted-foreground">
                                        <span className="rounded-lg bg-muted/60 px-2 py-1">
                                            #{item.id}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-sky-400 to-blue-600 text-xs font-bold text-white shadow-xs">
                                                {item.patient_name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="font-bold text-foreground">
                                                    {item.patient_name}
                                                </div>
                                                {item.patient_phone && (
                                                    <div className="text-xs text-muted-foreground font-mono">
                                                        {item.patient_phone}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-4">
                                        {item.service_type === 'emergency' ? (
                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/15 px-3 py-1 text-xs font-bold text-rose-700 dark:text-rose-300">
                                                <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
                                                {t('dashboard.reception.emergency')}
                                            </span>
                                        ) : item.service_type === 'laboratory' ? (
                                            <span className="inline-flex items-center gap-1 rounded-full border border-purple-500/30 bg-purple-500/15 px-3 py-1 text-xs font-semibold text-purple-700 dark:text-purple-300">
                                                <IconFlask className="h-3.5 w-3.5" />
                                                {t('nav.laboratory')}
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-700 dark:text-sky-300">
                                                <IconStethoscope className="h-3.5 w-3.5" />
                                                {t('dashboard.reception.doctorVisits')}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-5 py-4">
                                        {item.doctor_name ? (
                                            <div>
                                                <div className="font-semibold text-foreground">
                                                    {item.doctor_name}
                                                </div>
                                                {item.doctor_specialty && (
                                                    <div className="text-xs text-muted-foreground capitalize">
                                                        {formatSpecialty(item.doctor_specialty)}
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <span className="text-xs italic text-muted-foreground">
                                                {t('patients.show.unassigned')}
                                            </span>
                                        )}
                                    </td>
                                    <td className="max-w-[180px] truncate px-5 py-4 text-xs text-muted-foreground">
                                        {item.complaint || '—'}
                                    </td>
                                    <td className="px-5 py-4 text-xs">
                                        <div className="font-bold text-foreground">
                                            {item.checked_in_at_diff}
                                        </div>
                                        <div className="text-muted-foreground">{item.checked_in_time}</div>
                                    </td>
                                    <td className="px-5 py-4">
                                        <StatusBadge status={item.status} />
                                    </td>
                                    <td className="px-5 py-4 text-end">
                                        <div className="flex items-center justify-end gap-2">
                                            {item.status === 'waiting' && (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => updateQueueStatus(item.id, 'in-progress')}
                                                    className="h-7 rounded-lg border-sky-500/40 text-xs font-semibold text-sky-600 hover:bg-sky-500 hover:text-white dark:text-sky-400"
                                                >
                                                    {t('dashboard.reception.markInProgress')}
                                                </Button>
                                            )}
                                            {item.status === 'in-progress' && (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => updateQueueStatus(item.id, 'completed')}
                                                    className="h-7 rounded-lg border-emerald-500/40 text-xs font-semibold text-emerald-600 hover:bg-emerald-500 hover:text-white dark:text-emerald-400"
                                                >
                                                    {t('dashboard.reception.markCompleted')}
                                                </Button>
                                            )}
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className="h-7 rounded-lg px-2.5 text-xs hover:bg-white/60 dark:hover:bg-white/10"
                                                asChild
                                            >
                                                <Link href={`/visits/${item.id}`}>
                                                    {t('dashboard.reception.viewVisit')}
                                                </Link>
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* =========================================================================
                SECTION 2: DOCTOR ROSTER & ROOMS CAPACITY (3D Glass Grid)
               ========================================================================= */}
            <div className="mb-6 rounded-3xl border border-white/60 bg-white/70 p-6 shadow-[0_16px_40px_rgba(0,0,0,0.04)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/70">
                <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30">
                                <IconStethoscope className="h-5 w-5" />
                            </div>
                            <h2 className="text-lg font-bold tracking-tight text-foreground">
                                {t('dashboard.reception.doctorRoster')}
                            </h2>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                            {t('dashboard.reception.doctorRosterDescription')}
                        </p>
                    </div>
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setAddDoctorOpen(true)}
                        className="rounded-xl border-white/50 bg-white/60 shadow-xs hover:bg-white dark:border-white/10 dark:bg-slate-800/60"
                    >
                        <IconPlus className="me-1.5 h-4 w-4" />
                        {t('dashboard.reception.addDoctor')}
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {doctors.map((doc) => {
                        const isBusy = (doc.in_progress_count ?? 0) > 0;
                        const isWaiting = (doc.waiting_count ?? 0) > 0;

                        return (
                            <div
                                key={doc.id}
                                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/60 bg-white/60 p-4 shadow-xs backdrop-blur-xl transition-all duration-300 ease-out hover:-translate-y-1 hover:border-sky-400/50 hover:shadow-lg dark:border-white/10 dark:bg-slate-800/60"
                            >
                                <div>
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <h4 className="truncate font-bold text-foreground">
                                                {doc.name}
                                            </h4>
                                            <p className="text-xs text-muted-foreground capitalize">
                                                {formatSpecialty(doc.specialty)}
                                            </p>
                                        </div>
                                        <span
                                            className={cn(
                                                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold',
                                                isBusy
                                                    ? 'border border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                                    : isWaiting
                                                    ? 'border border-blue-500/30 bg-blue-500/15 text-blue-700 dark:text-blue-300'
                                                    : 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                            )}
                                        >
                                            <span
                                                className={cn(
                                                    'h-1.5 w-1.5 rounded-full',
                                                    isBusy ? 'bg-amber-500' : isWaiting ? 'bg-blue-500' : 'bg-emerald-500'
                                                )}
                                            />
                                            {isBusy
                                                ? t('dashboard.reception.busy')
                                                : isWaiting
                                                ? t('dashboard.reception.filterWaiting')
                                                : t('dashboard.reception.available')}
                                        </span>
                                    </div>

                                    <div className="mt-3.5 grid grid-cols-2 gap-2 border-t border-border/40 pt-3 text-xs text-muted-foreground">
                                        <div>
                                            <span className="block text-[10px] uppercase font-bold tracking-wider text-muted-foreground/70">
                                                {t('dashboard.reception.shift')}
                                            </span>
                                            <span className="font-semibold text-foreground capitalize">
                                                {formatShift(doc.shift)}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="block text-[10px] uppercase font-bold tracking-wider text-muted-foreground/70">
                                                {t('dashboard.reception.fee')}
                                            </span>
                                            <span className="font-semibold text-foreground">
                                                {doc.consultation_fee ? formatCurrency(doc.consultation_fee) : t('dashboard.reception.free')}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mt-3 flex items-center justify-between rounded-xl bg-muted/40 p-2.5 text-xs">
                                        <span className="text-muted-foreground">
                                            {t('dashboard.reception.currentQueue')}
                                        </span>
                                        <span className="font-bold text-foreground">
                                            {doc.waiting_count ?? 0} {t('dashboard.reception.filterWaiting').toLowerCase()}
                                        </span>
                                    </div>
                                </div>

                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="mt-4 h-8 w-full rounded-xl border-sky-500/30 text-xs font-semibold text-sky-600 hover:bg-sky-500 hover:text-white dark:text-sky-400"
                                    onClick={() => openQuickCheckIn(doc.id)}
                                >
                                    <IconUserPlus className="me-1 h-3.5 w-3.5" />
                                    {t('dashboard.reception.quickCheckIn')}
                                </Button>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* =========================================================================
                SECTION 3: SMART CASHIER & BILLING HUB (3D Glass Violet Hub)
               ========================================================================= */}
            <div className="mb-6 overflow-hidden rounded-3xl border border-violet-500/30 bg-white/75 shadow-[0_16px_40px_rgba(0,0,0,0.05)] backdrop-blur-2xl dark:border-violet-500/20 dark:bg-slate-900/75 dark:shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
                <div className="border-b border-border/40 bg-gradient-to-r from-violet-500/10 via-transparent to-transparent p-5 sm:p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-400 border border-violet-500/30">
                                    <IconCoin className="h-5 w-5" />
                                </div>
                                <h2 className="text-lg font-bold tracking-tight text-foreground">
                                    {t('dashboard.reception.cashierHub')}
                                </h2>
                                {unpaidPaymentsCount > 0 && (
                                    <span className="rounded-full bg-violet-600 px-3 py-0.5 text-xs font-bold text-white shadow-xs">
                                        {unpaidPaymentsCount} {t('dashboard.reception.allPending')}
                                    </span>
                                )}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                                {t('dashboard.reception.cashierHubDescription')}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <div className="relative min-w-[220px]">
                                <IconSearch className="absolute start-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    value={cashierSearch}
                                    onChange={(e) => setCashierSearch(e.target.value)}
                                    placeholder={t('dashboard.reception.searchInvoicesPlaceholder')}
                                    className="h-9 rounded-xl border-white/50 bg-white/70 ps-9 text-xs backdrop-blur-md dark:border-white/10 dark:bg-slate-800/70"
                                />
                            </div>
                            <Button
                                size="sm"
                                variant="outline"
                                asChild
                                className="h-9 rounded-xl border-white/50 bg-white/70 shadow-xs hover:bg-white dark:border-white/10 dark:bg-slate-800/70"
                            >
                                <Link href={paymentChecksRoute()}>
                                    <IconClipboardCheck className="me-1.5 h-4 w-4 text-violet-600 dark:text-violet-400" />
                                    {t('dashboard.reception.viewAllPaymentChecks')}
                                </Link>
                            </Button>
                        </div>
                    </div>

                    {/* Cashier Tabs */}
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setCashierTab('all')}
                            className={cn(
                                'rounded-xl px-3 py-1.5 text-xs font-semibold transition-all',
                                cashierTab === 'all'
                                    ? 'bg-violet-600 text-white shadow-md shadow-violet-600/30 ring-1 ring-white/30'
                                    : 'border border-border/60 bg-white/50 text-muted-foreground hover:bg-white dark:bg-slate-800/50'
                            )}
                        >
                            🏷️ {t('dashboard.reception.allPending')} ({pendingPayments.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setCashierTab('prescriptions')}
                            className={cn(
                                'rounded-xl px-3 py-1.5 text-xs font-semibold transition-all',
                                cashierTab === 'prescriptions'
                                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 ring-1 ring-white/30'
                                    : 'border border-border/60 bg-white/50 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:bg-slate-800/50'
                            )}
                        >
                            💊 {t('dashboard.reception.prescriptionsTab')} ({pendingPrescriptionPayments.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setCashierTab('lab')}
                            className={cn(
                                'rounded-xl px-3 py-1.5 text-xs font-semibold transition-all',
                                cashierTab === 'lab'
                                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30 ring-1 ring-white/30'
                                    : 'border border-border/60 bg-white/50 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:bg-slate-800/50'
                            )}
                        >
                            🧪 {t('dashboard.reception.labTab')} ({pendingLabPayments.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setCashierTab('recent')}
                            className={cn(
                                'rounded-xl px-3 py-1.5 text-xs font-semibold transition-all',
                                cashierTab === 'recent'
                                    ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30 ring-1 ring-white/30'
                                    : 'border border-border/60 bg-white/50 text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:bg-slate-800/50'
                            )}
                        >
                            🧾 {t('dashboard.reception.receiptsTab')} ({recentPayments.length})
                        </button>
                    </div>
                </div>

                <div className="p-5 sm:p-6">
                    {/* Prescriptions Tab */}
                    {cashierTab === 'prescriptions' && (
                        <div className="space-y-3">
                            {filteredPrescriptions.length === 0 && (
                                <div className="py-12 text-center text-sm text-muted-foreground">
                                    <IconPill className="mx-auto mb-2.5 h-10 w-10 opacity-30" />
                                    {t('dashboard.reception.noPendingPrescriptionPayments')}
                                </div>
                            )}
                            {filteredPrescriptions.map((invoice) => (
                                <div
                                    key={invoice.id}
                                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/60 bg-white/60 p-4 shadow-xs backdrop-blur-xl transition-all hover:border-emerald-400/50 hover:shadow-md dark:border-white/10 dark:bg-slate-800/60"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2.5">
                                            <span className="rounded-lg bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
                                                {invoice.invoice_number}
                                            </span>
                                            <span className="font-bold text-foreground">
                                                {invoice.patient.full_name}
                                            </span>
                                        </div>
                                        <p className="mt-1.5 truncate text-xs text-muted-foreground">
                                            {invoice.items
                                                ? invoice.items.map((i) => `${i.description} (${i.quantity})`).join(', ')
                                                : t('dashboard.reception.prescriptionSettlement')}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                                            {formatCurrency(Number(invoice.total_amount))}
                                        </span>
                                        <Button
                                            size="sm"
                                            className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 font-semibold text-white shadow-md shadow-emerald-500/25 ring-1 ring-white/30 hover:scale-105 transition-all"
                                            onClick={() => payInvoice(invoice.id, Number(invoice.total_amount))}
                                        >
                                            <IconCoin className="me-1.5 h-4 w-4" />
                                            {t('dashboard.reception.payAndReceipt')}
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Lab Bills Tab */}
                    {cashierTab === 'lab' && (
                        <div className="space-y-3">
                            {filteredLabBills.length === 0 && (
                                <div className="py-12 text-center text-sm text-muted-foreground">
                                    <IconFlask className="mx-auto mb-2.5 h-10 w-10 opacity-30" />
                                    {t('dashboard.reception.noPendingLaboratoryPayments')}
                                </div>
                            )}
                            {filteredLabBills.map((labPayment) => (
                                <div
                                    key={labPayment.id}
                                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/60 bg-white/60 p-4 shadow-xs backdrop-blur-xl transition-all hover:border-violet-400/50 hover:shadow-md dark:border-white/10 dark:bg-slate-800/60"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2.5">
                                            <span className="rounded-lg bg-violet-500/15 px-2.5 py-1 font-mono text-xs font-bold text-violet-700 dark:text-violet-300">
                                                {labPayment.invoice.invoice_number}
                                            </span>
                                            <span className="font-bold text-foreground">
                                                {labPayment.visit.patient.full_name}
                                            </span>
                                        </div>
                                        <p className="mt-1.5 text-xs text-muted-foreground">
                                            {labPayment.name}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-lg font-black text-violet-600 dark:text-violet-400">
                                            {formatCurrency(Number(labPayment.invoice.total_amount))}
                                        </span>
                                        <Button
                                            size="sm"
                                            className="rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 font-semibold text-white shadow-md shadow-violet-500/25 ring-1 ring-white/30 hover:scale-105 transition-all"
                                            onClick={() =>
                                                payInvoice(labPayment.invoice.id, Number(labPayment.invoice.total_amount))
                                            }
                                        >
                                            <IconCoin className="me-1.5 h-4 w-4" />
                                            {t('dashboard.reception.payAndReceipt')}
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* All Pending Tab */}
                    {cashierTab === 'all' && (
                        <div className="space-y-3">
                            {filteredPendingGeneral.length === 0 && (
                                <div className="py-12 text-center text-sm text-muted-foreground">
                                    <IconCheck className="mx-auto mb-2.5 h-10 w-10 text-emerald-500 opacity-60" />
                                    {t('dashboard.reception.noPendingPayments')}
                                </div>
                            )}
                            {filteredPendingGeneral.map((invoice) => (
                                <div
                                    key={invoice.id}
                                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/60 bg-white/60 p-4 shadow-xs backdrop-blur-xl transition-all hover:border-sky-400/50 hover:shadow-md dark:border-white/10 dark:bg-slate-800/60"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2.5">
                                            <span className="rounded-lg bg-muted/60 px-2.5 py-1 font-mono text-xs font-bold text-muted-foreground">
                                                {invoice.invoice_number}
                                            </span>
                                            <span className="font-bold text-foreground">
                                                {invoice.patient.full_name}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-lg font-black text-foreground">
                                            {formatCurrency(Number(invoice.total_amount))}
                                        </span>
                                        <Button
                                            size="sm"
                                            className="rounded-xl bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 font-semibold text-white shadow-md shadow-sky-500/25 ring-1 ring-white/30 hover:scale-105 transition-all"
                                            onClick={() => payInvoice(invoice.id, Number(invoice.total_amount))}
                                        >
                                            <IconCoin className="me-1.5 h-4 w-4" />
                                            {t('dashboard.reception.payAndReceipt')}
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Recent Receipts Tab */}
                    {cashierTab === 'recent' && (
                        <div className="space-y-3">
                            {filteredRecent.length === 0 && (
                                <div className="py-12 text-center text-sm text-muted-foreground">
                                    <IconReceipt className="mx-auto mb-2.5 h-10 w-10 opacity-30" />
                                    {t('dashboard.reception.noTransactions')}
                                </div>
                            )}
                            {filteredRecent.map((invoice) => (
                                <div
                                    key={invoice.id}
                                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/60 bg-white/60 p-4 shadow-xs backdrop-blur-xl dark:border-white/10 dark:bg-slate-800/60"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2.5">
                                            <span className="rounded-lg bg-muted/60 px-2.5 py-1 font-mono text-xs font-bold text-muted-foreground">
                                                {invoice.invoice_number}
                                            </span>
                                            <span className="font-bold text-foreground">
                                                {invoice.patient.full_name}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-lg font-black text-foreground">
                                            {formatCurrency(Number(invoice.total_amount))}
                                        </span>
                                        <StatusBadge status={invoice.status} />
                                        {invoice.status === 'paid' && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => window.open(`/invoices/${invoice.id}/receipt`, '_blank')}
                                                className="h-8 rounded-xl border-white/50 bg-white/70 text-xs shadow-xs hover:bg-white dark:border-white/10 dark:bg-slate-800/70"
                                            >
                                                <IconPrinter className="me-1 h-3.5 w-3.5" />
                                                {t('dashboard.reception.printReceipt')}
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* =========================================================================
                SECTION 4: FINANCIAL & CLINICAL ANALYTICS (3D Glass Charts)
               ========================================================================= */}
            <div className="mb-6 grid gap-6 lg:grid-cols-2">
                <div className="rounded-3xl border border-white/60 bg-white/70 p-6 shadow-[0_16px_40px_rgba(0,0,0,0.04)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/70">
                    <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30">
                                <IconUsers className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="font-bold text-foreground">
                                    {t('dashboard.reception.patientsVisitsTrend')}
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                    {periodChartLabels[currentPeriod]}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="relative h-72 w-full">
                        {!hasAnyChartData && (
                            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-2xl bg-background/80 text-center">
                                <p className="text-sm text-muted-foreground">
                                    {t('dashboard.reception.noPatientOrVisitData')}
                                </p>
                            </div>
                        )}
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb30" />
                                <XAxis
                                    dataKey="label"
                                    tick={{ fontSize: 11, fill: '#6b7280' }}
                                    angle={-30}
                                    textAnchor="end"
                                    height={50}
                                />
                                <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} />
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: '1rem',
                                        backgroundColor: 'rgba(255, 255, 255, 0.85)',
                                        backdropFilter: 'blur(12px)',
                                        border: '1px solid rgba(255, 255, 255, 0.4)',
                                        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08)',
                                    }}
                                />
                                <Legend />
                                <Line
                                    type="monotone"
                                    dataKey="patients"
                                    name={t('patients.title')}
                                    stroke="#0ea5e9"
                                    strokeWidth={3}
                                    dot={{ r: 3, fill: '#0ea5e9' }}
                                    activeDot={{ r: 6 }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="visits"
                                    name={t('nav.visits')}
                                    stroke="#10b981"
                                    strokeWidth={3}
                                    dot={{ r: 3, fill: '#10b981' }}
                                    activeDot={{ r: 6 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="rounded-3xl border border-white/60 bg-white/70 p-6 shadow-[0_16px_40px_rgba(0,0,0,0.04)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/70">
                    <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                                <IconTrendingUp className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="font-bold text-foreground">
                                    {t('dashboard.reception.revenueTrend')}
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                    {periodChartLabels[currentPeriod]}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="relative h-72 w-full">
                        {!hasRevenueChartData && (
                            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-2xl bg-background/80 text-center">
                                <p className="text-sm text-muted-foreground">
                                    {t('dashboard.reception.noRevenueData')}
                                </p>
                            </div>
                        )}
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb30" />
                                <XAxis
                                    dataKey="label"
                                    tick={{ fontSize: 11, fill: '#6b7280' }}
                                    angle={-30}
                                    textAnchor="end"
                                    height={50}
                                />
                                <YAxis
                                    tick={{ fontSize: 11, fill: '#6b7280' }}
                                    tickFormatter={(value: number) => formatCurrency(value)}
                                />
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: '1rem',
                                        backgroundColor: 'rgba(255, 255, 255, 0.85)',
                                        backdropFilter: 'blur(12px)',
                                        border: '1px solid rgba(255, 255, 255, 0.4)',
                                        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08)',
                                    }}
                                    formatter={(value) => formatCurrency(Number(value ?? 0))}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="revenue"
                                    name={t('dashboard.reception.revenueTrend')}
                                    stroke="#8b5cf6"
                                    strokeWidth={3}
                                    dot={{ r: 3, fill: '#8b5cf6' }}
                                    activeDot={{ r: 6 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Department Revenue Breakdown */}
            <div className="rounded-3xl border border-white/60 bg-white/70 p-6 shadow-[0_16px_40px_rgba(0,0,0,0.04)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/70">
                <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-400 border border-violet-500/30">
                                <IconWallet className="h-5 w-5" />
                            </div>
                            <h3 className="font-bold text-foreground">
                                {t('dashboard.reception.revenueBreakdown')}
                            </h3>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                            {t('dashboard.reception.revenueBreakdownDescription', { period: trendLabel })}
                        </p>
                    </div>
                    <div className="text-start sm:text-end">
                        <div className="text-2xl font-black text-foreground">
                            {formatCurrency(revenue)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                            {t('dashboard.reception.total', { period: trendLabel })}
                        </div>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-white/60 bg-white/60 p-4 shadow-xs backdrop-blur-xl dark:border-white/10 dark:bg-slate-800/60">
                        <div className="mb-3 flex items-center justify-between">
                            <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                                <IconStethoscope className="h-4 w-4 text-blue-500" />
                                {t('dashboard.reception.doctorVisits')}
                            </span>
                            <span className="font-extrabold text-blue-600 dark:text-blue-400">
                                {formatCurrency(revenueBreakdown.visits)}
                            </span>
                        </div>
                        <ProgressBar
                            value={revenueBreakdown.visits}
                            max={totalBreakdown}
                            className="bg-gradient-to-r from-sky-400 to-blue-600"
                        />
                        <p className="mt-2 text-xs font-medium text-muted-foreground">
                            {t('dashboard.reception.percentageOfTotal', {
                                percentage:
                                    totalBreakdown > 0
                                        ? Math.round((revenueBreakdown.visits / totalBreakdown) * 100)
                                        : 0,
                            })}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/60 bg-white/60 p-4 shadow-xs backdrop-blur-xl dark:border-white/10 dark:bg-slate-800/60">
                        <div className="mb-3 flex items-center justify-between">
                            <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                                <IconFlask className="h-4 w-4 text-amber-500" />
                                {t('nav.laboratory')}
                            </span>
                            <span className="font-extrabold text-amber-600 dark:text-amber-400">
                                {formatCurrency(revenueBreakdown.lab)}
                            </span>
                        </div>
                        <ProgressBar
                            value={revenueBreakdown.lab}
                            max={totalBreakdown}
                            className="bg-gradient-to-r from-amber-400 to-amber-600"
                        />
                        <p className="mt-2 text-xs font-medium text-muted-foreground">
                            {t('dashboard.reception.percentageOfTotal', {
                                percentage:
                                    totalBreakdown > 0
                                        ? Math.round((revenueBreakdown.lab / totalBreakdown) * 100)
                                        : 0,
                            })}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/60 bg-white/60 p-4 shadow-xs backdrop-blur-xl dark:border-white/10 dark:bg-slate-800/60">
                        <div className="mb-3 flex items-center justify-between">
                            <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                                <IconPill className="h-4 w-4 text-emerald-500" />
                                {t('nav.pharmacy')}
                            </span>
                            <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                                {formatCurrency(revenueBreakdown.pharmacy)}
                            </span>
                        </div>
                        <ProgressBar
                            value={revenueBreakdown.pharmacy}
                            max={totalBreakdown}
                            className="bg-gradient-to-r from-emerald-400 to-teal-600"
                        />
                        <p className="mt-2 text-xs font-medium text-muted-foreground">
                            {t('dashboard.reception.percentageOfTotal', {
                                percentage:
                                    totalBreakdown > 0
                                        ? Math.round((revenueBreakdown.pharmacy / totalBreakdown) * 100)
                                        : 0,
                            })}
                        </p>
                    </div>
                </div>
            </div>

            {/* =========================================================================
                MODALS: Frosted Glass Modals
               ========================================================================= */}

            {/* Quick Check-In Dialog */}
            <Dialog open={quickCheckInOpen} onOpenChange={setQuickCheckInOpen}>
                <DialogContent className="max-w-md rounded-3xl border border-white/50 bg-white/90 p-6 shadow-2xl backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/90">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-lg font-bold">
                            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                <IconSparkles className="h-4 w-4" />
                            </div>
                            {t('dashboard.reception.quickCheckIn')}
                        </DialogTitle>
                        <DialogDescription>
                            {t('dashboard.reception.quickCheckInDescription')}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleQuickCheckInSubmit} className="space-y-4 py-2">
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="checkin-patient">{t('dashboard.reception.patientSelect')} *</Label>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setQuickCheckInOpen(false);
                                        setRegisterPatientOpen(true);
                                    }}
                                    className="text-xs font-semibold text-primary hover:underline"
                                >
                                    + {t('dashboard.reception.registerPatient')}
                                </button>
                            </div>
                            <Select
                                value={checkInData.patient_id}
                                onValueChange={(val) => setCheckInData('patient_id', val)}
                            >
                                <SelectTrigger id="checkin-patient" className="rounded-xl">
                                    <SelectValue placeholder={t('dashboard.reception.searchPatientPlaceholder')} />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl">
                                    {availablePatients.map((p) => (
                                        <SelectItem key={p.id} value={String(p.id)}>
                                            {p.full_name} {p.phone ? `(${p.phone})` : ''}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {checkInErrors.patient_id && (
                                <p className="text-xs text-destructive">{checkInErrors.patient_id}</p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="checkin-service">{t('dashboard.reception.serviceTypeSelect')} *</Label>
                            <Select
                                value={checkInData.service_type}
                                onValueChange={(val) => setCheckInData('service_type', val)}
                            >
                                <SelectTrigger id="checkin-service" className="rounded-xl">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl">
                                    <SelectItem value="doctor_visit">🩺 {t('dashboard.reception.doctorVisits')}</SelectItem>
                                    <SelectItem value="emergency">🚨 {t('dashboard.reception.emergency')}</SelectItem>
                                    <SelectItem value="laboratory">🧪 {t('nav.laboratory')}</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="checkin-doctor">{t('dashboard.reception.assignedDoctor')}</Label>
                            <Select
                                value={checkInData.doctor_id}
                                onValueChange={(val) => setCheckInData('doctor_id', val)}
                            >
                                <SelectTrigger id="checkin-doctor" className="rounded-xl">
                                    <SelectValue placeholder={t('patients.create.selectDoctor')} />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl">
                                    {doctors.map((d) => (
                                        <SelectItem key={d.id} value={String(d.id)}>
                                            {d.name} {d.specialty ? `(${formatSpecialty(d.specialty)})` : ''}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {checkInErrors.doctor_id && (
                                <p className="text-xs text-destructive">{checkInErrors.doctor_id}</p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="checkin-complaint">{t('dashboard.reception.complaintInput')}</Label>
                            <Textarea
                                id="checkin-complaint"
                                value={checkInData.complaint}
                                onChange={(e) => setCheckInData('complaint', e.target.value)}
                                placeholder={t('dashboard.reception.complaintPlaceholder')}
                                rows={2}
                                className="rounded-xl"
                            />
                        </div>

                        <div className="flex justify-end gap-2.5 pt-3">
                            <Button
                                type="button"
                                variant="outline"
                                className="rounded-xl"
                                onClick={() => setQuickCheckInOpen(false)}
                            >
                                {t('common.cancel')}
                            </Button>
                            <Button
                                type="submit"
                                disabled={checkInProcessing || !checkInData.patient_id}
                                className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 font-semibold text-white shadow-md shadow-emerald-500/25 ring-1 ring-white/30"
                            >
                                <IconSparkles className="me-1.5 h-4 w-4" />
                                {t('dashboard.reception.checkInBtn')}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Add Doctor Dialog */}
            <Dialog open={addDoctorOpen} onOpenChange={setAddDoctorOpen}>
                <DialogContent className="max-w-lg rounded-3xl border border-white/50 bg-white/90 p-6 shadow-2xl backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/90">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-lg font-bold">
                            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400">
                                <IconStethoscope className="h-4 w-4" />
                            </div>
                            {t('dashboard.reception.registerNewDoctor')}
                        </DialogTitle>
                        <DialogDescription>
                            {t('dashboard.reception.registerNewDoctorDescription')}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleAddDoctor} className="grid gap-4 py-2">
                        <div className="grid gap-1.5">
                            <Label htmlFor="doc-name">{t('dashboard.reception.fullName')} *</Label>
                            <Input
                                id="doc-name"
                                value={doctorData.name}
                                onChange={(e) => setDoctorData('name', e.target.value)}
                                placeholder="Dr. Sarah Jenkins"
                                className="rounded-xl"
                            />
                            {doctorErrors.name && (
                                <p className="text-sm text-destructive">{doctorErrors.name}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-1.5">
                                <Label htmlFor="doc-specialty">{t('dashboard.reception.specialty')} *</Label>
                                <select
                                    id="doc-specialty"
                                    value={doctorData.specialty}
                                    onChange={(e) => setDoctorData('specialty', e.target.value)}
                                    className="flex h-9 w-full rounded-xl border border-input bg-card px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-2"
                                >
                                    <option value="">{t('dashboard.reception.selectSpecialty')}</option>
                                    {specialties.map((s) => (
                                        <option key={s.value} value={s.value}>
                                            {formatSpecialty(s.value)}
                                        </option>
                                    ))}
                                </select>
                                {doctorErrors.specialty && (
                                    <p className="text-sm text-destructive">{doctorErrors.specialty}</p>
                                )}
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="doc-shift">{t('dashboard.reception.shift')} *</Label>
                                <select
                                    id="doc-shift"
                                    value={doctorData.shift}
                                    onChange={(e) => setDoctorData('shift', e.target.value)}
                                    className="flex h-9 w-full rounded-xl border border-input bg-card px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-2"
                                >
                                    <option value="">{t('dashboard.reception.selectShift')}</option>
                                    {shifts.map((s) => (
                                        <option key={s.value} value={s.value}>
                                            {formatShift(s.value)}
                                        </option>
                                    ))}
                                </select>
                                {doctorErrors.shift && (
                                    <p className="text-sm text-destructive">{doctorErrors.shift}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-1.5">
                                <Label htmlFor="doc-phone">{t('patients.phone')}</Label>
                                <Input
                                    id="doc-phone"
                                    value={doctorData.phone}
                                    onChange={(e) => setDoctorData('phone', e.target.value)}
                                    placeholder="0700000000"
                                    className="rounded-xl"
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="doc-license">{t('dashboard.reception.licenseNumber')}</Label>
                                <Input
                                    id="doc-license"
                                    value={doctorData.license_number}
                                    onChange={(e) => setDoctorData('license_number', e.target.value)}
                                    placeholder="MED-12345"
                                    className="rounded-xl"
                                />
                            </div>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="doc-fee">{t('dashboard.reception.consultationFee')}</Label>
                            <Input
                                id="doc-fee"
                                type="number"
                                min={0}
                                value={doctorData.consultation_fee}
                                onChange={(e) => setDoctorData('consultation_fee', e.target.value)}
                                placeholder="500"
                                className="rounded-xl"
                            />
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
                                value={doctorData.share_percentage}
                                onChange={(e) => setDoctorData('share_percentage', e.target.value)}
                                placeholder="40"
                                className="rounded-xl"
                            />
                            {doctorErrors.share_percentage && (
                                <p className="text-sm text-destructive">{doctorErrors.share_percentage}</p>
                            )}
                        </div>

                        <Separator />

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-1.5">
                                <Label htmlFor="doc-email">{t('dashboard.reception.email')} *</Label>
                                <Input
                                    id="doc-email"
                                    type="email"
                                    value={doctorData.email}
                                    onChange={(e) => setDoctorData('email', e.target.value)}
                                    placeholder="doctor@hospital.local"
                                    className="rounded-xl"
                                />
                                {doctorErrors.email && (
                                    <p className="text-sm text-destructive">{doctorErrors.email}</p>
                                )}
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="doc-password">{t('dashboard.reception.password')} *</Label>
                                <Input
                                    id="doc-password"
                                    type="password"
                                    value={doctorData.password}
                                    onChange={(e) => setDoctorData('password', e.target.value)}
                                    placeholder={locale === 'prs' ? 'حداقل ۸ نویسه' : 'min. 8 characters'}
                                    className="rounded-xl"
                                />
                                {doctorErrors.password && (
                                    <p className="text-sm text-destructive">{doctorErrors.password}</p>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end gap-2.5 pt-3">
                            <Button
                                type="button"
                                variant="outline"
                                className="rounded-xl"
                                onClick={() => setAddDoctorOpen(false)}
                            >
                                {t('common.cancel')}
                            </Button>
                            <Button
                                type="submit"
                                disabled={doctorProcessing}
                                className="rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 font-semibold text-white shadow-md shadow-sky-500/25 ring-1 ring-white/30"
                            >
                                <IconUserPlus className="me-2 h-4 w-4" />
                                {t('dashboard.reception.registerDoctor')}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Add Expense Dialog */}
            <Dialog open={addExpenseOpen} onOpenChange={setAddExpenseOpen}>
                <DialogContent className="max-w-lg rounded-3xl border border-white/50 bg-white/90 p-6 shadow-2xl backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/90">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-lg font-bold">
                            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-400">
                                <IconReceipt className="h-4 w-4" />
                            </div>
                            {t('dashboard.reception.addNewExpense')}
                        </DialogTitle>
                        <DialogDescription>
                            {t('dashboard.reception.addNewExpenseDescription')}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleAddExpense} className="grid gap-4 py-2">
                        <div className="grid gap-1.5">
                            <Label htmlFor="expense-title">{t('dashboard.reception.expenseTitle')} *</Label>
                            <Input
                                id="expense-title"
                                value={expenseData.title}
                                onChange={(e) => setExpenseData('title', e.target.value)}
                                placeholder={locale === 'prs' ? 'مثلاً: بل برق اداری' : 'e.g. Office electricity bill'}
                                className="rounded-xl"
                            />
                            {expenseErrors.title && (
                                <p className="text-sm text-destructive">{expenseErrors.title}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-1.5">
                                <Label htmlFor="expense-category">{t('dashboard.reception.category')} *</Label>
                                <Select
                                    value={expenseData.category}
                                    onValueChange={(value) => setExpenseData('category', value)}
                                >
                                    <SelectTrigger id="expense-category" className="rounded-xl">
                                        <SelectValue placeholder={t('dashboard.reception.selectCategory')} />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl">
                                        {expenseCategories.map((category) => (
                                             <SelectItem key={category.value} value={category.value}>
                                                 {formatCategory(category.value)}
                                             </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {expenseErrors.category && (
                                    <p className="text-sm text-destructive">{expenseErrors.category}</p>
                                )}
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="expense-amount">{t('dashboard.reception.expenseAmount')} *</Label>
                                <Input
                                    id="expense-amount"
                                    type="number"
                                    min={0.01}
                                    step={0.01}
                                    value={expenseData.amount}
                                    onChange={(e) => setExpenseData('amount', e.target.value)}
                                    placeholder="5000"
                                    className="rounded-xl"
                                />
                                {expenseErrors.amount && (
                                    <p className="text-sm text-destructive">{expenseErrors.amount}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="expense-date">{t('dashboard.reception.expenseDate')} *</Label>
                            <Input
                                id="expense-date"
                                type="date"
                                value={expenseData.spent_at}
                                onChange={(e) => setExpenseData('spent_at', e.target.value)}
                                className="rounded-xl"
                            />
                            {expenseErrors.spent_at && (
                                <p className="text-sm text-destructive">{expenseErrors.spent_at}</p>
                            )}
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="expense-description">
                                {t('dashboard.reception.expenseDescription')}
                            </Label>
                            <Textarea
                                id="expense-description"
                                value={expenseData.description}
                                onChange={(e) => setExpenseData('description', e.target.value)}
                                placeholder={locale === 'prs' ? 'جزئیات اختیاری درباره این هزینه...' : 'Optional details about the expense...'}
                                rows={3}
                                className="rounded-xl"
                            />
                        </div>

                        <div className="flex justify-end gap-2.5 pt-3">
                            <Button
                                type="button"
                                variant="outline"
                                className="rounded-xl"
                                onClick={() => setAddExpenseOpen(false)}
                            >
                                {t('common.cancel')}
                            </Button>
                            <Button
                                type="submit"
                                disabled={expenseProcessing}
                                className="rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 font-semibold text-white shadow-md shadow-violet-500/25 ring-1 ring-white/30"
                            >
                                <IconPlus className="me-2 h-4 w-4" />
                                {t('dashboard.reception.saveExpense')}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Generated Credentials Dialog */}
            <Dialog open={credsOpen} onOpenChange={setCredsOpen}>
                <DialogContent className="max-w-md rounded-3xl border border-white/50 bg-white/90 p-6 shadow-2xl backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/90">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-lg font-bold">
                            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                <IconKey className="h-4 w-4" />
                            </div>
                            {t('dashboard.reception.doctorRegisteredSuccessfully')}
                        </DialogTitle>
                        <DialogDescription>
                            {t('dashboard.reception.doctorRegisteredDescription', { name: creds.doctorName ?? '' })}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 rounded-2xl border border-white/50 bg-muted/40 p-4">
                        <div className="space-y-1">
                            <p className="text-xs font-semibold text-muted-foreground uppercase">
                                {t('dashboard.reception.loginEmail')}
                            </p>
                            <div className="flex items-center gap-2">
                                <code className="flex-1 rounded-xl bg-background px-3 py-1.5 font-mono text-sm border border-border/40">
                                    {creds.doctorEmail}
                                </code>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="rounded-xl"
                                    onClick={() => copyToClipboard(creds.doctorEmail ?? '')}
                                >
                                    <IconCopy className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                        <div className="space-y-1">
                            <p className="text-xs font-semibold text-muted-foreground uppercase">
                                {t('dashboard.reception.password')}
                            </p>
                            <div className="flex items-center gap-2">
                                <code className="flex-1 rounded-xl bg-background px-3 py-1.5 font-mono text-sm border border-border/40">
                                    {creds.doctorPassword}
                                </code>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="rounded-xl"
                                    onClick={() => copyToClipboard(creds.doctorPassword ?? '')}
                                >
                                    <IconCopy className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        ⚠ {t('dashboard.reception.saveCredentialsWarning')}
                    </p>
                    <div className="flex justify-end pt-2">
                        <Button
                            className="rounded-xl bg-primary text-primary-foreground font-semibold px-5"
                            onClick={() => setCredsOpen(false)}
                        >
                            {t('dashboard.reception.done')}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Register Patient Modal */}
            <RegisterPatientModal
                open={registerPatientOpen}
                onOpenChange={setRegisterPatientOpen}
                doctors={doctors}
            />
        </div>
    );
}

ReceptionDashboard.layout = {
    breadcrumbs: [
        {
            title: 'Reception',
            href: reception(),
        },
    ],
};
