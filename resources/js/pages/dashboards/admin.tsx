import { Deferred, Head, Link, router } from '@inertiajs/react';
import {
    IconAlertTriangle,
    IconBuildingHospital,
    IconCheck,
    IconClipboardList,
    IconClock,
    IconCoin,
    IconCreditCard,
    IconFileInvoice,
    IconFlask,
    IconMedicineSyrup,
    IconPill,
    IconReportMedical,
    IconStethoscope,
    IconTrendingDown,
    IconTrendingUp,
    IconUserCheck,
    IconUserPlus,
    IconUsers,
    IconWallet,
} from '@tabler/icons-react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useI18n } from '@/i18n';
import { cn, formatCurrency } from '@/lib/utils';
import { admin } from '@/routes/dashboards';
import { index as financeRoute } from '@/routes/finance';
import { index as inventoryRoute } from '@/routes/inventory';
import { index as invoicesRoute } from '@/routes/invoices';
import { index as labTestsRoute } from '@/routes/lab-tests';
import { index as patientsRoute } from '@/routes/patients';
import { index as prescriptionsRoute } from '@/routes/prescriptions';
import { index as visitsRoute } from '@/routes/visits';

interface SystemStats {
    total_patients: number;
    total_visits: number;
    total_invoices: number;
    total_staff: number;
    total_medicines: number;
    total_lab_tests: number;
    total_prescriptions: number;
}

interface PeriodStats {
    new_patients: number;
    new_visits: number;
    completed_visits: number;
    waiting_patients: number;
    in_progress_patients: number;
    emergency_visits: number;
    prescriptions_written: number;
    prescriptions_dispensed: number;
    lab_tests_ordered: number;
    lab_tests_completed: number;
}

interface FinancialOverview {
    total_invoiced: number;
    total_collected: number;
    total_expenses: number;
    net_profit: number;
    pending_receivables: number;
    revenue_visits: number;
    revenue_pharmacy: number;
    revenue_lab: number;
}

interface DepartmentActivity {
    reception: {
        check_ins: number;
        registrations: number;
        invoices_created: number;
        payments_collected: number;
    };
    doctor: {
        consultations: number;
        prescriptions: number;
        lab_orders: number;
        completed: number;
    };
    pharmacy: {
        dispensed: number;
        pending: number;
        low_stock_items: number;
    };
    laboratory: {
        tests_ordered: number;
        tests_completed: number;
        samples_pending: number;
    };
}

interface StaffSummary {
    admins: number;
    receptionists: number;
    doctors: number;
    pharmacists: number;
    lab_technicians: number;
    total: number;
}

interface InventoryAlert {
    id: number;
    name: string;
    stock_quantity: number;
    reorder_level: number;
    unit: string | null;
}

interface RecentActivity {
    recent_visits: Array<{
        id: number;
        patient_name: string;
        doctor_name: string | null;
        status: string;
        service_type: string | null;
        created_at: string;
    }>;
    recent_invoices: Array<{
        id: number;
        invoice_number: string;
        patient_name: string;
        total_amount: number | string;
        paid_amount: number | string;
        status: string;
        created_at: string;
    }>;
    top_doctors: Array<{
        id: number;
        name: string;
        specialty: string | null;
        visits_today: number;
        consultation_fee: number | null;
    }>;
}

interface ChartData {
    labels: string[];
    patients: number[];
    visits: number[];
    revenue: number[];
}

interface AdminDashboardProps {
    period: 'daily' | 'weekly' | 'monthly';
    systemStats: SystemStats;
    periodStats: PeriodStats;
    financialOverview: FinancialOverview;
    departmentActivity: DepartmentActivity;
    staffSummary: StaffSummary;
    inventoryAlerts: InventoryAlert[];
    recentActivity?: RecentActivity;
    charts?: ChartData;
}

const DEPT_COLORS = ['#0EA5E9', '#10B981', '#8B5CF6'];

export default function AdminDashboard({
    period,
    systemStats,
    periodStats,
    financialOverview,
    departmentActivity,
    staffSummary,
    inventoryAlerts,
    recentActivity,
    charts,
}: AdminDashboardProps) {
    const { t, dir, locale } = useI18n();
    const isRtl = dir === 'rtl';

    const handlePeriodChange = (nextPeriod: 'daily' | 'weekly' | 'monthly') => {
        router.get(
            admin.url(),
            { period: nextPeriod },
            { preserveState: true, preserveScroll: true },
        );
    };

    const revenuePieData = [
        {
            name: t('dashboard.admin.visitsRevenue'),
            value: financialOverview.revenue_visits,
        },
        {
            name: t('dashboard.admin.pharmacyRevenue'),
            value: financialOverview.revenue_pharmacy,
        },
        {
            name: t('dashboard.admin.labRevenue'),
            value: financialOverview.revenue_lab,
        },
    ].filter((item) => item.value > 0);

    const chartTrendData = charts
        ? charts.labels.map((label, idx) => ({
              label,
              patients: charts.patients[idx] ?? 0,
              visits: charts.visits[idx] ?? 0,
              revenue: charts.revenue[idx] ?? 0,
          }))
        : [];

    return (
        <>
            <Head title={t('dashboard.admin.title')} />

            <div className="space-y-8 p-6 lg:p-8">
                {/* Header & Period Switcher */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <div className="flex items-center gap-3">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-brand-600 to-sky-400 text-white shadow-md shadow-brand-500/20">
                                <IconBuildingHospital className="h-6 w-6" />
                            </span>
                            <div>
                                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                                    {t('dashboard.admin.title')}
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    {t('dashboard.admin.subtitle')}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5 self-start rounded-xl border border-border/80 bg-muted/60 p-1 shadow-xs md:self-auto">
                        {(['daily', 'weekly', 'monthly'] as const).map((p) => (
                            <button
                                key={p}
                                type="button"
                                onClick={() => handlePeriodChange(p)}
                                className={cn(
                                    'rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all',
                                    period === p
                                        ? 'bg-background text-foreground shadow-xs'
                                        : 'text-muted-foreground hover:text-foreground',
                                )}
                            >
                                {t(`dashboard.admin.periodFilter.${p}`)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Primary High-Level Stat Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        title={t('dashboard.admin.totalPatients')}
                        value={systemStats.total_patients.toLocaleString(locale === 'prs' ? 'fa' : 'en')}
                        description={
                            <span className="inline-flex items-center gap-1">
                                <bdi dir="ltr">+{periodStats.new_patients.toLocaleString(locale === 'prs' ? 'fa' : 'en')}</bdi>
                                <span>{t(`dashboard.admin.periodFilter.${period}`).toLowerCase()}</span>
                            </span>
                        }
                        icon={IconUsers}
                        variant="primary"
                    />
                    <StatCard
                        title={t('dashboard.admin.totalVisits')}
                        value={systemStats.total_visits.toLocaleString(locale === 'prs' ? 'fa' : 'en')}
                        description={t('dashboard.admin.visitsBreakdown', {
                            completed: periodStats.completed_visits.toLocaleString(locale === 'prs' ? 'fa' : 'en'),
                            waiting: periodStats.waiting_patients.toLocaleString(locale === 'prs' ? 'fa' : 'en'),
                        })}
                        icon={IconStethoscope}
                        variant="info"
                    />
                    <StatCard
                        title={t('dashboard.admin.cashCollected')}
                        value={formatCurrency(financialOverview.total_collected)}
                        description={
                            <span>
                                {t('dashboard.admin.totalInvoiced')}:{' '}
                                <bdi dir="ltr">{formatCurrency(financialOverview.total_invoiced)}</bdi>
                            </span>
                        }
                        icon={IconWallet}
                        variant="success"
                    />
                    <StatCard
                        title={t('dashboard.admin.netProfit')}
                        value={formatCurrency(financialOverview.net_profit)}
                        description={
                            <span>
                                {t('dashboard.admin.operationalExpenses')}:{' '}
                                <bdi dir="ltr">{formatCurrency(financialOverview.total_expenses)}</bdi>
                            </span>
                        }
                        icon={IconCoin}
                        variant={financialOverview.net_profit >= 0 ? 'default' : 'danger'}
                    />
                </div>

                {/* Financial Summary & Breakdown */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Financial Performance Metrics */}
                    <Card className="rounded-2xl border-border/60 shadow-card lg:col-span-2">
                        <CardHeader className="flex flex-row items-center justify-between pb-3">
                            <div>
                                <CardTitle className="text-base font-semibold">
                                    {t('dashboard.admin.financialSummary')}
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    {t('dashboard.admin.financialTracking', {
                                        period: t(`dashboard.admin.periodFilter.${period}`),
                                    })}
                                </CardDescription>
                            </div>
                            <Button variant="outline" size="sm" asChild className="h-8 text-xs">
                                <Link href={financeRoute.url()}>
                                    <IconCreditCard className="me-1.5 h-3.5 w-3.5" />
                                    {t('nav.finance')}
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                                <div className="rounded-xl border border-border/50 bg-muted/30 p-3.5">
                                    <span className="text-xs text-muted-foreground">
                                        {t('dashboard.admin.totalInvoiced')}
                                    </span>
                                    <p className="mt-1 text-lg font-bold text-foreground">
                                        <bdi dir="ltr">{formatCurrency(financialOverview.total_invoiced)}</bdi>
                                    </p>
                                </div>
                                <div className="rounded-xl border border-border/50 bg-emerald-50/50 p-3.5 dark:bg-emerald-950/20">
                                    <span className="text-xs text-emerald-700 dark:text-emerald-400">
                                        {t('dashboard.admin.cashCollected')}
                                    </span>
                                    <p className="mt-1 text-lg font-bold text-emerald-800 dark:text-emerald-300">
                                        <bdi dir="ltr">{formatCurrency(financialOverview.total_collected)}</bdi>
                                    </p>
                                </div>
                                <div className="rounded-xl border border-border/50 bg-rose-50/50 p-3.5 dark:bg-rose-950/20">
                                    <span className="text-xs text-rose-700 dark:text-rose-400">
                                        {t('dashboard.admin.operationalExpenses')}
                                    </span>
                                    <p className="mt-1 text-lg font-bold text-rose-800 dark:text-rose-300">
                                        <bdi dir="ltr">{formatCurrency(financialOverview.total_expenses)}</bdi>
                                    </p>
                                </div>
                                <div className="rounded-xl border border-border/50 bg-amber-50/50 p-3.5 dark:bg-amber-950/20">
                                    <span className="text-xs text-amber-700 dark:text-amber-400">
                                        {t('dashboard.admin.pendingReceivables')}
                                    </span>
                                    <p className="mt-1 text-lg font-bold text-amber-800 dark:text-amber-300">
                                        <bdi dir="ltr">{formatCurrency(financialOverview.pending_receivables)}</bdi>
                                    </p>
                                </div>
                            </div>

                            {/* Revenue by Department breakdown bars */}
                            <div className="space-y-3">
                                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground rtl:normal-case rtl:tracking-normal">
                                    {t('dashboard.admin.revenueDistribution')}
                                </h4>
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                    <div className="flex items-center justify-between rounded-xl border border-sky-200/60 bg-sky-50/50 p-3 dark:border-sky-900/50 dark:bg-sky-950/20">
                                        <div className="flex items-center gap-2.5">
                                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
                                                <IconStethoscope className="h-4 w-4" />
                                            </span>
                                            <div>
                                                <p className="text-xs font-medium text-muted-foreground">
                                                    {t('dashboard.admin.visitsRevenue')}
                                                </p>
                                                <p className="text-sm font-bold text-foreground">
                                                    <bdi dir="ltr">{formatCurrency(financialOverview.revenue_visits)}</bdi>
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between rounded-xl border border-emerald-200/60 bg-emerald-50/50 p-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                                        <div className="flex items-center gap-2.5">
                                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                                <IconPill className="h-4 w-4" />
                                            </span>
                                            <div>
                                                <p className="text-xs font-medium text-muted-foreground">
                                                    {t('dashboard.admin.pharmacyRevenue')}
                                                </p>
                                                <p className="text-sm font-bold text-foreground">
                                                    <bdi dir="ltr">{formatCurrency(financialOverview.revenue_pharmacy)}</bdi>
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between rounded-xl border border-purple-200/60 bg-purple-50/50 p-3 dark:border-purple-900/50 dark:bg-purple-950/20">
                                        <div className="flex items-center gap-2.5">
                                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
                                                <IconFlask className="h-4 w-4" />
                                            </span>
                                            <div>
                                                <p className="text-xs font-medium text-muted-foreground">
                                                    {t('dashboard.admin.labRevenue')}
                                                </p>
                                                <p className="text-sm font-bold text-foreground">
                                                    <bdi dir="ltr">{formatCurrency(financialOverview.revenue_lab)}</bdi>
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Revenue Pie Chart */}
                    <Card className="rounded-2xl border-border/60 shadow-card">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base font-semibold">
                                {t('dashboard.admin.revenueDistribution')}
                            </CardTitle>
                            <CardDescription className="text-xs">
                                {t('dashboard.admin.deptShareBillings')}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center justify-center pt-2">
                            {revenuePieData.length > 0 ? (
                                <div className="h-56 w-full" dir="ltr">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={revenuePieData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={50}
                                                outerRadius={75}
                                                paddingAngle={4}
                                                dataKey="value"
                                            >
                                                {revenuePieData.map((_, index) => (
                                                    <Cell
                                                        key={`cell-${index}`}
                                                        fill={DEPT_COLORS[index % DEPT_COLORS.length]}
                                                    />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                formatter={(value: any) => [
                                                    formatCurrency(Number(value) || 0),
                                                    t('dashboard.admin.revenue'),
                                                ]}
                                                contentStyle={{
                                                    direction: dir,
                                                    textAlign: isRtl ? 'right' : 'left',
                                                    borderRadius: '0.75rem',
                                                }}
                                            />
                                            <Legend
                                                wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="flex h-56 flex-col items-center justify-center text-center text-xs text-muted-foreground">
                                    <IconCoin className="mb-2 h-8 w-8 opacity-30" />
                                    {t('dashboard.admin.noDeptRevenue')}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Deferred Charts: Operational & Revenue Trends */}
                <Card className="rounded-2xl border-border/60 shadow-card">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <div>
                            <CardTitle className="text-base font-semibold">
                                {t('dashboard.admin.operationalTrends')}
                            </CardTitle>
                            <CardDescription className="text-xs">
                                {t('dashboard.admin.operationalTrendsDescription')}
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Deferred
                            data="charts"
                            fallback={
                                <div className="space-y-3 py-6">
                                    <Skeleton className="h-64 w-full rounded-xl" />
                                </div>
                            }
                        >
                            {chartTrendData.length > 0 ? (
                                <div className="h-72 w-full pt-4" dir="ltr">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={chartTrendData}>
                                            <defs>
                                                <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.4} />
                                                    <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0} />
                                                </linearGradient>
                                                <linearGradient id="colorPatients" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                                                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                                            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                                            <YAxis tick={{ fontSize: 11 }} />
                                            <Tooltip
                                                contentStyle={{
                                                    direction: dir,
                                                    textAlign: isRtl ? 'right' : 'left',
                                                    borderRadius: '0.75rem',
                                                }}
                                            />
                                            <Legend wrapperStyle={{ fontSize: '12px' }} />
                                            <Area
                                                type="monotone"
                                                dataKey="visits"
                                                name={t('dashboard.admin.patientVisits')}
                                                stroke="#0EA5E9"
                                                strokeWidth={2}
                                                fillOpacity={1}
                                                fill="url(#colorVisits)"
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="patients"
                                                name={t('dashboard.admin.newRegistrations')}
                                                stroke="#10B981"
                                                strokeWidth={2}
                                                fillOpacity={1}
                                                fill="url(#colorPatients)"
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="flex h-64 flex-col items-center justify-center text-center text-xs text-muted-foreground">
                                    <IconTrendingUp className="mb-2 h-8 w-8 opacity-30" />
                                    {t('dashboard.admin.noActivityData')}
                                </div>
                            )}
                        </Deferred>
                    </CardContent>
                </Card>

                {/* Department Pulse Matrix */}
                <div>
                    <h3 className="mb-4 text-base font-semibold text-foreground">
                        {t('dashboard.admin.deptActivity')}
                    </h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {/* Reception */}
                        <Card className="rounded-2xl border-border/60 shadow-card transition-all hover:shadow-card-hover">
                            <CardHeader className="flex flex-row items-center justify-between pb-3">
                                <CardTitle className="text-sm font-semibold">
                                    {t('dashboard.admin.receptionPulse')}
                                </CardTitle>
                                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                    <IconUserPlus className="h-4 w-4" />
                                </span>
                            </CardHeader>
                            <CardContent className="space-y-2 text-xs">
                                <div className="flex justify-between border-b border-border/40 pb-1.5">
                                    <span className="text-muted-foreground">{t('dashboard.admin.checkIns')}</span>
                                    <span className="font-semibold text-foreground">{departmentActivity.reception.check_ins}</span>
                                </div>
                                <div className="flex justify-between border-b border-border/40 pb-1.5">
                                    <span className="text-muted-foreground">{t('dashboard.admin.registrations')}</span>
                                    <span className="font-semibold text-foreground">{departmentActivity.reception.registrations}</span>
                                </div>
                                <div className="flex justify-between border-b border-border/40 pb-1.5">
                                    <span className="text-muted-foreground">{t('dashboard.admin.invoicesCreated')}</span>
                                    <span className="font-semibold text-foreground">{departmentActivity.reception.invoices_created}</span>
                                </div>
                                <div className="flex justify-between pt-0.5">
                                    <span className="text-muted-foreground">{t('dashboard.admin.paymentsReceived')}</span>
                                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">{departmentActivity.reception.payments_collected}</span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Doctor OPD */}
                        <Card className="rounded-2xl border-border/60 shadow-card transition-all hover:shadow-card-hover">
                            <CardHeader className="flex flex-row items-center justify-between pb-3">
                                <CardTitle className="text-sm font-semibold">
                                    {t('dashboard.admin.doctorPulse')}
                                </CardTitle>
                                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                    <IconStethoscope className="h-4 w-4" />
                                </span>
                            </CardHeader>
                            <CardContent className="space-y-2 text-xs">
                                <div className="flex justify-between border-b border-border/40 pb-1.5">
                                    <span className="text-muted-foreground">{t('dashboard.admin.consultations')}</span>
                                    <span className="font-semibold text-foreground">{departmentActivity.doctor.consultations}</span>
                                </div>
                                <div className="flex justify-between border-b border-border/40 pb-1.5">
                                    <span className="text-muted-foreground">{t('dashboard.admin.prescriptionsWritten')}</span>
                                    <span className="font-semibold text-foreground">{departmentActivity.doctor.prescriptions}</span>
                                </div>
                                <div className="flex justify-between border-b border-border/40 pb-1.5">
                                    <span className="text-muted-foreground">{t('dashboard.admin.labOrders')}</span>
                                    <span className="font-semibold text-foreground">{departmentActivity.doctor.lab_orders}</span>
                                </div>
                                <div className="flex justify-between pt-0.5">
                                    <span className="text-muted-foreground">{t('dashboard.admin.completedVisits')}</span>
                                    <span className="font-semibold text-foreground">{departmentActivity.doctor.completed}</span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Pharmacy */}
                        <Card className="rounded-2xl border-border/60 shadow-card transition-all hover:shadow-card-hover">
                            <CardHeader className="flex flex-row items-center justify-between pb-3">
                                <CardTitle className="text-sm font-semibold">
                                    {t('dashboard.admin.pharmacyPulse')}
                                </CardTitle>
                                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                                    <IconPill className="h-4 w-4" />
                                </span>
                            </CardHeader>
                            <CardContent className="space-y-2 text-xs">
                                <div className="flex justify-between border-b border-border/40 pb-1.5">
                                    <span className="text-muted-foreground">{t('dashboard.admin.medicinesDispensed')}</span>
                                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">{departmentActivity.pharmacy.dispensed}</span>
                                </div>
                                <div className="flex justify-between border-b border-border/40 pb-1.5">
                                    <span className="text-muted-foreground">{t('dashboard.admin.pendingPrescriptions')}</span>
                                    <span className="font-semibold text-amber-600 dark:text-amber-400">{departmentActivity.pharmacy.pending}</span>
                                </div>
                                <div className="flex justify-between pt-0.5">
                                    <span className="text-muted-foreground">{t('dashboard.admin.lowStockCount')}</span>
                                    <span className={cn('font-semibold', departmentActivity.pharmacy.low_stock_items > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-foreground')}>
                                        {departmentActivity.pharmacy.low_stock_items}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Laboratory */}
                        <Card className="rounded-2xl border-border/60 shadow-card transition-all hover:shadow-card-hover">
                            <CardHeader className="flex flex-row items-center justify-between pb-3">
                                <CardTitle className="text-sm font-semibold">
                                    {t('dashboard.admin.labPulse')}
                                </CardTitle>
                                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                                    <IconFlask className="h-4 w-4" />
                                </span>
                            </CardHeader>
                            <CardContent className="space-y-2 text-xs">
                                <div className="flex justify-between border-b border-border/40 pb-1.5">
                                    <span className="text-muted-foreground">{t('dashboard.admin.testsOrdered')}</span>
                                    <span className="font-semibold text-foreground">{departmentActivity.laboratory.tests_ordered}</span>
                                </div>
                                <div className="flex justify-between border-b border-border/40 pb-1.5">
                                    <span className="text-muted-foreground">{t('dashboard.admin.testsCompleted')}</span>
                                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">{departmentActivity.laboratory.tests_completed}</span>
                                </div>
                                <div className="flex justify-between pt-0.5">
                                    <span className="text-muted-foreground">{t('dashboard.admin.samplesPending')}</span>
                                    <span className="font-semibold text-amber-600 dark:text-amber-400">{departmentActivity.laboratory.samples_pending}</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Staff Roster & Inventory Alerts */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Staff Distribution */}
                    <Card className="rounded-2xl border-border/60 shadow-card">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base font-semibold">
                                {t('dashboard.admin.staffRoster')}
                            </CardTitle>
                            <CardDescription className="text-xs">
                                {t('dashboard.admin.activePersonnel', { count: staffSummary.total })}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex items-center justify-between rounded-xl border border-border/40 bg-muted/20 p-2.5 text-xs">
                                <span className="flex items-center gap-2 text-muted-foreground">
                                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                                    {t('dashboard.admin.doctors')}
                                </span>
                                <Badge variant="secondary" className="font-semibold">
                                    {staffSummary.doctors}
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between rounded-xl border border-border/40 bg-muted/20 p-2.5 text-xs">
                                <span className="flex items-center gap-2 text-muted-foreground">
                                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                    {t('dashboard.admin.receptionists')}
                                </span>
                                <Badge variant="secondary" className="font-semibold">
                                    {staffSummary.receptionists}
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between rounded-xl border border-border/40 bg-muted/20 p-2.5 text-xs">
                                <span className="flex items-center gap-2 text-muted-foreground">
                                    <span className="h-2 w-2 rounded-full bg-purple-500" />
                                    {t('dashboard.admin.pharmacists')}
                                </span>
                                <Badge variant="secondary" className="font-semibold">
                                    {staffSummary.pharmacists}
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between rounded-xl border border-border/40 bg-muted/20 p-2.5 text-xs">
                                <span className="flex items-center gap-2 text-muted-foreground">
                                    <span className="h-2 w-2 rounded-full bg-cyan-500" />
                                    {t('dashboard.admin.labTechnicians')}
                                </span>
                                <Badge variant="secondary" className="font-semibold">
                                    {staffSummary.lab_technicians}
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between rounded-xl border border-border/40 bg-muted/20 p-2.5 text-xs">
                                <span className="flex items-center gap-2 text-muted-foreground">
                                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                                    {t('dashboard.admin.administrators')}
                                </span>
                                <Badge variant="secondary" className="font-semibold">
                                    {staffSummary.admins}
                                </Badge>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Low Stock Alerts */}
                    <Card className="rounded-2xl border-border/60 shadow-card lg:col-span-2">
                        <CardHeader className="flex flex-row items-center justify-between pb-3">
                            <div>
                                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                                    <IconAlertTriangle className="h-4 w-4 text-amber-500" />
                                    {t('dashboard.admin.inventoryAlerts')}
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    {t('dashboard.admin.inventoryAlertsDescription')}
                                </CardDescription>
                            </div>
                            <Button variant="outline" size="sm" asChild className="h-8 text-xs">
                                <Link href={inventoryRoute.url()}>
                                    <IconPill className="me-1.5 h-3.5 w-3.5" />
                                    {t('nav.inventory')}
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {inventoryAlerts.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <Table className="text-xs">
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>{t('dashboard.admin.medicineName')}</TableHead>
                                                <TableHead>{t('dashboard.admin.currentStock')}</TableHead>
                                                <TableHead>{t('dashboard.admin.reorderLevel')}</TableHead>
                                                <TableHead className="text-end">{t('dashboard.admin.status')}</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {inventoryAlerts.map((item) => (
                                                <TableRow key={item.id}>
                                                    <TableCell className="font-medium text-foreground">
                                                        {item.name}
                                                    </TableCell>
                                                    <TableCell className="text-rose-600 font-bold dark:text-rose-400">
                                                        {item.stock_quantity.toLocaleString(locale === 'prs' ? 'fa' : 'en')} {item.unit ?? ''}
                                                    </TableCell>
                                                    <TableCell className="text-muted-foreground">
                                                        {item.reorder_level.toLocaleString(locale === 'prs' ? 'fa' : 'en')} {item.unit ?? ''}
                                                    </TableCell>
                                                    <TableCell className="text-end">
                                                        <Badge variant="destructive" className="text-[10px]">
                                                            {t('dashboard.admin.reorderNeeded')}
                                                        </Badge>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            ) : (
                                <div className="flex h-44 flex-col items-center justify-center text-center text-xs text-muted-foreground">
                                    <IconCheck className="mb-2 h-7 w-7 text-emerald-500" />
                                    {t('dashboard.admin.allStockHealthy')}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Deferred Recent Activity & Top Clinicians */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Recent Encounters */}
                    <Card className="rounded-2xl border-border/60 shadow-card">
                        <CardHeader className="flex flex-row items-center justify-between pb-3">
                            <div>
                                <CardTitle className="text-base font-semibold">
                                    {t('dashboard.admin.recentVisits')}
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    {t('dashboard.admin.recentVisitsDescription')}
                                </CardDescription>
                            </div>
                            <Button variant="ghost" size="sm" asChild className="h-7 text-xs">
                                <Link href={visitsRoute.url()}>
                                    {t('dashboard.admin.viewDetails')}
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <Deferred
                                data="recentActivity"
                                fallback={
                                    <div className="space-y-2 py-2">
                                        <Skeleton className="h-8 w-full" />
                                        <Skeleton className="h-8 w-full" />
                                        <Skeleton className="h-8 w-full" />
                                    </div>
                                }
                            >
                                {recentActivity?.recent_visits && recentActivity.recent_visits.length > 0 ? (
                                    <div className="space-y-3">
                                        {recentActivity.recent_visits.map((visit) => (
                                            <div
                                                key={visit.id}
                                                className="flex items-center justify-between rounded-xl border border-border/40 p-2.5 text-xs"
                                            >
                                                <div>
                                                    <p className="font-semibold text-foreground">
                                                        {visit.patient_name}
                                                    </p>
                                                    <p className="text-[11px] text-muted-foreground">
                                                        {visit.doctor_name
                                                            ? t('dashboard.admin.doctorPrefix', { name: visit.doctor_name })
                                                            : t('dashboard.admin.unassigned')}{' '}
                                                        • {visit.created_at}
                                                    </p>
                                                </div>
                                                <StatusBadge status={visit.status} />
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="py-6 text-center text-xs text-muted-foreground">
                                        {t('dashboard.admin.noVisitsRecorded')}
                                    </p>
                                )}
                            </Deferred>
                        </CardContent>
                    </Card>

                    {/* Recent Invoices */}
                    <Card className="rounded-2xl border-border/60 shadow-card">
                        <CardHeader className="flex flex-row items-center justify-between pb-3">
                            <div>
                                <CardTitle className="text-base font-semibold">
                                    {t('dashboard.admin.recentInvoices')}
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    {t('dashboard.admin.recentInvoicesDescription')}
                                </CardDescription>
                            </div>
                            <Button variant="ghost" size="sm" asChild className="h-7 text-xs">
                                <Link href={invoicesRoute.url()}>
                                    {t('dashboard.admin.viewDetails')}
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <Deferred
                                data="recentActivity"
                                fallback={
                                    <div className="space-y-2 py-2">
                                        <Skeleton className="h-8 w-full" />
                                        <Skeleton className="h-8 w-full" />
                                        <Skeleton className="h-8 w-full" />
                                    </div>
                                }
                            >
                                {recentActivity?.recent_invoices && recentActivity.recent_invoices.length > 0 ? (
                                    <div className="space-y-3">
                                        {recentActivity.recent_invoices.map((inv) => (
                                            <div
                                                key={inv.id}
                                                className="flex items-center justify-between rounded-xl border border-border/40 p-2.5 text-xs"
                                            >
                                                <div>
                                                    <p className="font-semibold text-foreground">
                                                        {inv.invoice_number}
                                                    </p>
                                                    <p className="text-[11px] text-muted-foreground">
                                                        {inv.patient_name} • {inv.created_at}
                                                    </p>
                                                </div>
                                                <div className="text-end">
                                                    <p className="font-semibold text-foreground">
                                                        <bdi dir="ltr">{formatCurrency(Number(inv.total_amount) || 0)}</bdi>
                                                    </p>
                                                    <StatusBadge status={inv.status} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="py-6 text-center text-xs text-muted-foreground">
                                        {t('dashboard.admin.noInvoicesRecorded')}
                                    </p>
                                )}
                            </Deferred>
                        </CardContent>
                    </Card>

                    {/* Top Doctors Today */}
                    <Card className="rounded-2xl border-border/60 shadow-card">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base font-semibold">
                                {t('dashboard.admin.topDoctors')}
                            </CardTitle>
                            <CardDescription className="text-xs">
                                {t('dashboard.admin.topDoctorsDescription')}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Deferred
                                data="recentActivity"
                                fallback={
                                    <div className="space-y-2 py-2">
                                        <Skeleton className="h-8 w-full" />
                                        <Skeleton className="h-8 w-full" />
                                        <Skeleton className="h-8 w-full" />
                                    </div>
                                }
                            >
                                {recentActivity?.top_doctors && recentActivity.top_doctors.length > 0 ? (
                                    <div className="space-y-3">
                                        {recentActivity.top_doctors.map((doc) => (
                                            <div
                                                key={doc.id}
                                                className="flex items-center justify-between rounded-xl border border-border/40 p-2.5 text-xs"
                                            >
                                                <div className="flex items-center gap-2.5">
                                                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 font-bold dark:text-emerald-400">
                                                        {doc.name.charAt(0)}
                                                    </span>
                                                    <div>
                                                        <p className="font-semibold text-foreground">{doc.name}</p>
                                                        <p className="text-[11px] text-muted-foreground">
                                                            {doc.specialty ?? t('dashboard.admin.generalPhysician')}
                                                        </p>
                                                    </div>
                                                </div>
                                                <Badge variant="outline" className="text-xs font-semibold">
                                                    {t('dashboard.admin.visitsCount', { count: doc.visits_today })}
                                                </Badge>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="py-6 text-center text-xs text-muted-foreground">
                                        {t('dashboard.admin.noDoctorsActive')}
                                    </p>
                                )}
                            </Deferred>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

AdminDashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: admin(),
        },
    ],
};
