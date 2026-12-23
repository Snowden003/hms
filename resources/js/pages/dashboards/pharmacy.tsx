import { Head, Link, router } from '@inertiajs/react';
import {
    IconAlertTriangle,
    IconBrain,
    IconBuildingHospital,
    IconCashRegister,
    IconClipboardList,
    IconPackage,
    IconPill,
    IconPlus,
    IconShoppingCart,
    IconTrendingUp,
} from '@tabler/icons-react';
import { useCallback } from 'react';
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

import { NotificationPanel } from '@/components/notification-panel';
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
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { StatusBadge } from '@/components/ui/status-badge';
import type { PushNotification } from '@/hooks/use-notification-polling';
import { useNotificationPolling } from '@/hooks/use-notification-polling';
import { useI18n } from '@/i18n';
import { formatCurrency } from '@/lib/utils';
import { pharmacy } from '@/routes/dashboards';
import { create as inventoryCreate, index as inventoryIndex } from '@/routes/inventory';
import { create as salesCreate } from '@/routes/over-the-counter-sales';
import {
    index as prescriptionsIndex,
    show as prescriptionsShow,
} from '@/routes/prescriptions';
import {
    index as purchasesIndex,
    create as purchasesCreate,
} from '@/routes/purchases';

interface PrescriptionItem {
    medicine: { name: string };
    quantity: string;
}

interface Prescription {
    id: number;
    visit: {
        patient: { full_name: string };
    };
    items: PrescriptionItem[];
    status: string;
    sent_to_pharmacy_at: string | null;
}

interface Medicine {
    id: number;
    name: string;
    stock_quantity: number;
    reorder_level: number;
    unit: string;
    unit_price: number;
}

interface PeriodTotals {
    today: number;
    week: number;
    month: number;
}

interface Props {
    period: 'daily' | 'weekly' | 'monthly';
    stats: {
        prescriptions_dispensed: number;
        items_sold: number;
        sales_value: number;
        purchases_value: number;
    };
    totals: {
        sales: PeriodTotals;
        purchases: PeriodTotals;
    };
    topMedicine: { name: string; quantity: number } | null;
    inventoryValue: number;
    inventorySaleValue: number;
    prescriptionQueue: Prescription[];
    pendingDispenses: Prescription[];
    lowStockMedicines: Medicine[];
    charts: {
        labels: string[];
        sales: number[];
        purchases: number[];
    };
    aiAgent: {
        provider: string;
        totalSales: number;
        totalPurchases: number;
        netProfit: number;
        profitMargin: number;
        salesBreakdown: {
            prescription: number;
            overTheCounter: number;
        };
        purchasesBreakdown: {
            total: number;
        };
        transactionCounts: {
            sales: number;
            purchases: number;
        };
        averageSaleValue: number;
        averagePurchaseValue: number;
        unpaidSales: number;
        topMedicinesByRevenue: { name: string; revenue: number }[];
        generatedAt: string;
    };
}

const periodKeys: Record<string, string> = {
    daily: 'pharmacy.periods.daily',
    weekly: 'pharmacy.periods.weekly',
    monthly: 'pharmacy.periods.monthly',
};

export default function PharmacyDashboard({
    period,
    stats,
    totals,
    topMedicine,
    inventoryValue,
    inventorySaleValue,
    prescriptionQueue,
    pendingDispenses,
    lowStockMedicines,
    charts,
    aiAgent,
}: Props) {
    const { t, locale } = useI18n();
    const dateLocale = locale === 'prs' ? 'fa-AF' : 'en-US';

    const handleNotification = useCallback((n: PushNotification) => {
        if (n.data.title === 'New Prescription' || n.data.prescription_id !== undefined) {
            router.reload({
                only: [
                    'prescriptionQueue',
                    'pendingDispenses',
                    'pendingPrescriptionsCount',
                ],
                preserveScroll: true,
                preserveState: true,
            });
        }
    }, []);

    const { notifications, unreadCount, dismiss, dismissAll } =
        useNotificationPolling({
            onNotification: handleNotification,
        });

    function setPeriod(next: 'daily' | 'weekly' | 'monthly') {
        router.get(pharmacy.url(), { period: next }, { preserveState: true });
    }

    const chartData = charts.labels.map((label, index) => ({
        name: label,
        sales: charts.sales[index] ?? 0,
        purchases: charts.purchases[index] ?? 0,
    }));

    const pendingPrescriptions = prescriptionQueue.filter(
        (p) => p.status === 'pending' || p.status === 'sent',
    ).length;

    return (
        <div className="space-y-6 p-4 sm:p-6 lg:p-8">
            <Head title={t('pharmacy.title')} />

            <PageHeader
                title={t('pharmacy.title')}
                description={t('pharmacy.description')}
                icon={IconPill}
                breadcrumbs={[{ title: 'Pharmacy', href: pharmacy() }]}
            >
                <div className="flex items-center gap-1 rounded-xl border border-border/60 bg-card p-1 shadow-sm">
                    {(['daily', 'weekly', 'monthly'] as const).map((p) => (
                        <button
                            key={p}
                            onClick={() => setPeriod(p)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                                period === p
                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                    : 'text-muted-foreground hover:bg-muted'
                            }`}
                        >
                            {t(periodKeys[p])}
                        </button>
                    ))}
                </div>
                <Button asChild>
                    <Link href={purchasesCreate.url()}>
                        <IconPlus className="me-2 h-4 w-4" />
                        {t('pharmacy.actions.recordPurchase')}
                    </Link>
                </Button>
            </PageHeader>

            {/* Quick Actions */}
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <QuickAction
                    icon={IconCashRegister}
                    label={t('pharmacy.actions.purchase')}
                    href={purchasesIndex.url()}
                    color="bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-300"
                />
                <QuickAction
                    icon={IconPackage}
                    label={t('pharmacy.actions.inventory')}
                    href={inventoryIndex.url()}
                    color="bg-violet-50 text-violet-600 dark:bg-violet-900/20 dark:text-violet-300"
                />
                <QuickAction
                    icon={IconShoppingCart}
                    label={t('pharmacy.actions.sellMedicine')}
                    href={salesCreate.url()}
                    color="bg-sky-50 text-sky-600 dark:bg-sky-900/20 dark:text-sky-300"
                />
            </div>

            {/* Statistics */}
            <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title={t('pharmacy.stats.todaysSales')}
                    value={formatCurrency(totals.sales.today)}
                    description={t('pharmacy.stats.todaysSalesDescription')}
                    icon={IconTrendingUp}
                    variant="primary"
                />
                <StatCard
                    title={t('pharmacy.stats.pendingPrescriptions')}
                    value={pendingPrescriptions}
                    description={t('pharmacy.stats.pendingPrescriptionsDescription')}
                    icon={IconClipboardList}
                />
                <StatCard
                    title={t('pharmacy.stats.lowStock')}
                    value={lowStockMedicines.length}
                    description={t('pharmacy.stats.lowStockDescription')}
                    icon={IconAlertTriangle}
                    variant="warning"
                />
                <StatCard
                    title={t('pharmacy.stats.revenue')}
                    value={formatCurrency(stats.sales_value)}
                    description={t('pharmacy.stats.revenueDescription')}
                    icon={IconBuildingHospital}
                    variant="success"
                />
            </div>


            <div className="grid gap-6 xl:grid-cols-3">
                <Card className="h-full min-h-0 xl:col-span-2">
                    <CardHeader>
                        <CardTitle>{t('pharmacy.chart.title')}</CardTitle>
                        <CardDescription>
                            {t('pharmacy.chart.description')}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex min-h-0 flex-1 flex-col">
                        <div className="min-h-[320px] w-full flex-1 sm:min-h-[360px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={chartData}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="currentColor"
                                        className="stroke-border"
                                        vertical={false}
                                    />
                                    <XAxis
                                        dataKey="name"
                                        tick={{ fontSize: 12 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        tick={{ fontSize: 12 }}
                                        axisLine={false}
                                        tickLine={false}
                                        tickFormatter={(v) =>
                                            formatCurrency(Number(v))
                                        }
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            borderRadius: 12,
                                            border: '1px solid #E2E8F0',
                                            boxShadow:
                                                '0 10px 15px -3px rgba(15, 23, 42, 0.08)',
                                        }}
                                        formatter={(value) =>
                                            formatCurrency(Number(value))
                                        }
                                    />
                                    <Legend />
                                    <Line
                                        type="monotone"
                                        dataKey="sales"
                                        name={t('pharmacy.chart.sales')}
                                        stroke="#2EA8DF"
                                        strokeWidth={3}
                                        dot={{ r: 4, fill: '#2EA8DF' }}
                                        activeDot={{ r: 6 }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="purchases"
                                        name={t('pharmacy.chart.purchases')}
                                        stroke="#F59E0B"
                                        strokeWidth={3}
                                        dot={{ r: 4, fill: '#F59E0B' }}
                                        activeDot={{ r: 6 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                <div className="flex flex-col gap-6">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>{t('pharmacy.inventoryValue.title')}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-1">
                            <p className="text-3xl font-bold tracking-tight text-brand-700 dark:text-brand-300">
                                {formatCurrency(inventoryValue)}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {t('pharmacy.inventoryValue.description')}
                            </p>
                            <p className="pt-1 text-xs font-medium text-muted-foreground">
                                {t('pharmacy.inventoryValue.sellingValue')}:{' '}
                                <span className="text-foreground">
                                    {formatCurrency(inventorySaleValue)}
                                </span>
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>
                                {t('pharmacy.topSelling.title')}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {topMedicine ? (
                                <>
                                    <p className="text-lg font-bold uppercase">
                                        {topMedicine.name.toUpperCase()}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {t('pharmacy.topSelling.unitsSold', {
                                            count: topMedicine.quantity,
                                        })}
                                    </p>
                                </>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    {t('pharmacy.topSelling.empty')}
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>
                                {t('pharmacy.dayWeekMonth.title')}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    {t('pharmacy.dayWeekMonth.sales')}
                                </p>
                                <p className="font-semibold">
                                    {formatCurrency(totals.sales.today)} /{' '}
                                    {formatCurrency(totals.sales.week)} /{' '}
                                    {formatCurrency(totals.sales.month)}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    {t('pharmacy.dayWeekMonth.purchases')}
                                </p>
                                <p className="font-semibold">
                                    {formatCurrency(totals.purchases.today)} /{' '}
                                    {formatCurrency(totals.purchases.week)} /{' '}
                                    {formatCurrency(totals.purchases.month)}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <NotificationPanel
                        notifications={notifications}
                        unreadCount={unreadCount}
                        onDismiss={dismiss}
                        onDismissAll={dismissAll}
                    />
                </div>
            </div>

            {pendingDispenses.length > 0 && (
                <Card className="mt-8 border-s-4 [border-inline-start-color:var(--color-warning)]">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2">
                                <IconAlertTriangle className="h-5 w-5 text-warning" />
                                {t('pharmacy.awaitingDispense.title')}
                            </CardTitle>
                            <CardDescription>
                                {t('pharmacy.awaitingDispense.description')}
                            </CardDescription>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                            <Link href={prescriptionsIndex()}>
                                <IconClipboardList className="me-2 h-4 w-4" />
                                {t('pharmacy.actions.viewAll')}
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <DataTable>
                            <DataTableHeader>
                                <DataTableRow>
                                    <DataTableHead>{t('pharmacy.table.patient')}</DataTableHead>
                                    <DataTableHead>{t('pharmacy.table.medication')}</DataTableHead>
                                    <DataTableHead>{t('pharmacy.table.sent')}</DataTableHead>
                                    <DataTableHead className="text-end">
                                        {t('pharmacy.table.action')}
                                    </DataTableHead>
                                </DataTableRow>
                            </DataTableHeader>
                            <DataTableBody>
                                {pendingDispenses.map((prescription) => (
                                    <DataTableRow key={prescription.id}>
                                        <DataTableCell className="font-medium">
                                            {
                                                prescription.visit.patient
                                                    .full_name
                                            }
                                        </DataTableCell>
                                        <DataTableCell className="max-w-xs truncate">
                                            {prescription.items
                                                .map(
                                                    (item) =>
                                                        `${item.medicine.name.toUpperCase()} (${item.quantity})`,
                                                )
                                                .join(', ')}
                                        </DataTableCell>
                                        <DataTableCell>
                                            {prescription.sent_to_pharmacy_at
                                                ? new Date(
                                                      prescription.sent_to_pharmacy_at,
                                                  ).toLocaleString(dateLocale)
                                                : '—'}
                                        </DataTableCell>
                                        <DataTableCell className="text-end">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                asChild
                                                className="text-primary hover:bg-primary/5 hover:text-primary"
                                            >
                                                <Link
                                                    href={prescriptionsShow.url(
                                                        prescription.id,
                                                    )}
                                                >
                                                    {t('pharmacy.actions.open')}
                                                </Link>
                                            </Button>
                                        </DataTableCell>
                                    </DataTableRow>
                                ))}
                            </DataTableBody>
                        </DataTable>
                    </CardContent>
                </Card>
            )}

            <div className="mt-8 grid gap-6 xl:grid-cols-3">
                <Card className="xl:col-span-2">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>{t('pharmacy.prescriptionQueue.title')}</CardTitle>
                            <CardDescription>
                                {t('pharmacy.prescriptionQueue.description')}
                            </CardDescription>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                            <Link href={prescriptionsIndex.url()}>
                                <IconClipboardList className="me-2 h-4 w-4" />
                                {t('pharmacy.actions.viewAll')}
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {prescriptionQueue.length === 0 ? (
                            <EmptyState
                                icon={IconPill}
                                title={t(
                                    'pharmacy.prescriptionQueue.emptyTitle',
                                )}
                                description={t(
                                    'pharmacy.prescriptionQueue.emptyDescription',
                                )}
                                action={{
                                    label: t('pharmacy.actions.recordPurchase'),
                                    href: purchasesCreate.url(),
                                }}
                            />
                        ) : (
                            <DataTable>
                                <DataTableHeader>
                                    <DataTableRow>
                                        <DataTableHead>{t('pharmacy.table.patient')}</DataTableHead>
                                        <DataTableHead>
                                            {t('pharmacy.table.medication')}
                                        </DataTableHead>
                                        <DataTableHead>{t('pharmacy.table.status')}</DataTableHead>
                                    </DataTableRow>
                                </DataTableHeader>
                                <DataTableBody>
                                    {prescriptionQueue.map((prescription) => (
                                        <DataTableRow key={prescription.id}>
                                            <DataTableCell className="font-medium">
                                                {
                                                    prescription.visit.patient
                                                        .full_name
                                                }
                                            </DataTableCell>
                                            <DataTableCell className="max-w-xs truncate">
                                                {prescription.items
                                                    .map(
                                                        (item) =>
                                                            `${item.medicine.name} (${item.quantity})`,
                                                    )
                                                    .join(', ')}
                                            </DataTableCell>
                                            <DataTableCell>
                                                <StatusBadge
                                                    status={prescription.status}
                                                />
                                            </DataTableCell>
                                        </DataTableRow>
                                    ))}
                                </DataTableBody>
                            </DataTable>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>{t('pharmacy.externalSales.title')}</CardTitle>
                        <CardDescription>
                            {t('pharmacy.externalSales.description')}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <EmptyState
                            icon={IconShoppingCart}
                            title={t('pharmacy.externalSales.emptyTitle')}
                            description={t(
                                'pharmacy.externalSales.emptyDescription',
                            )}
                            action={{
                                label: t('pharmacy.actions.newSale'),
                                href: salesCreate.url(),
                            }}
                            className="py-8"
                        />
                    </CardContent>
                </Card>
            </div>

            {lowStockMedicines.length > 0 && (
                <Card className="mt-8">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2">
                                <IconAlertTriangle className="h-5 w-5 text-warning" />
                                {t('pharmacy.inventoryAlerts.title')}
                            </CardTitle>
                            <CardDescription>
                                {t('pharmacy.inventoryAlerts.description')}
                            </CardDescription>
                        </div>
                        <Button size="sm" asChild>
                            <Link href={inventoryCreate.url()}>
                                <IconPlus className="me-2 h-4 w-4" />
                                {t('pharmacy.actions.addStock')}
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <DataTable>
                            <DataTableHeader>
                                <DataTableRow>
                                    <DataTableHead>{t('pharmacy.table.medicine')}</DataTableHead>
                                    <DataTableHead>{t('pharmacy.table.stock')}</DataTableHead>
                                    <DataTableHead className="hidden lg:table-cell">{t('pharmacy.table.reorderLevel')}</DataTableHead>
                                    <DataTableHead className="hidden text-end xl:table-cell">
                                        {t('pharmacy.table.value')}
                                    </DataTableHead>
                                </DataTableRow>
                            </DataTableHeader>
                            <DataTableBody>
                                {lowStockMedicines.map((medicine) => (
                                    <DataTableRow key={medicine.id}>
                                        <DataTableCell className="max-w-[10rem] truncate font-medium uppercase sm:max-w-[14rem] lg:max-w-none">
                                            {medicine.name.toUpperCase()}
                                        </DataTableCell>
                                        <DataTableCell>
                                            <span className="font-semibold text-danger">
                                                {medicine.stock_quantity}
                                            </span>{' '}
                                            {medicine.unit}
                                        </DataTableCell>
                                        <DataTableCell className="hidden lg:table-cell">
                                            {medicine.reorder_level}
                                        </DataTableCell>
                                        <DataTableCell className="hidden text-end xl:table-cell">
                                            {formatCurrency(
                                                Number(
                                                    medicine.stock_quantity,
                                                ) * Number(medicine.unit_price),
                                            )}
                                        </DataTableCell>
                                    </DataTableRow>
                                ))}
                            </DataTableBody>
                        </DataTable>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

function QuickAction({
    icon: Icon,
    label,
    href,
    color,
}: {
    icon: React.ElementType;
    label: string;
    href: string;
    color: string;
}) {
    return (
        <Link
            href={href}
            className="group hover:shadow-card-hover flex flex-col items-center gap-3 rounded-2xl border border-border/60 bg-card p-4 text-center shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 sm:p-5"
        >
            <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110 ${color}`}
            >
                <Icon className="h-6 w-6" />
            </div>
            <span className="text-sm font-semibold text-foreground">
                {label}
            </span>
        </Link>
    );
}

PharmacyDashboard.layout = {
    breadcrumbs: [
        {
            title: 'Pharmacy',
            href: pharmacy(),
        },
    ],
};
