import { Head, Link, router } from '@inertiajs/react';
import {
    IconAlertTriangle,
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
import { formatCurrency } from '@/lib/utils';
import { pharmacy } from '@/routes/dashboards';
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
    prescriptionQueue: Prescription[];
    pendingDispenses: Prescription[];
    lowStockMedicines: Medicine[];
    charts: {
        labels: string[];
        sales: number[];
        purchases: number[];
    };
}

const periodLabels: Record<string, string> = {
    daily: 'Daily',
    weekly: 'Weekly',
    monthly: 'Monthly',
};

export default function PharmacyDashboard({
    period,
    stats,
    totals,
    topMedicine,
    inventoryValue,
    prescriptionQueue,
    pendingDispenses,
    lowStockMedicines,
    charts,
}: Props) {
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
        <>
            <Head title="Pharmacy Operations" />

            <PageHeader
                title="Pharmacy Operations"
                description="Purchase stock, manage inventory, sell medicine, and track performance."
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
                            {periodLabels[p]}
                        </button>
                    ))}
                </div>
                <Button asChild>
                    <Link href={purchasesCreate.url()}>
                        <IconPlus className="mr-2 h-4 w-4" />
                        Record Purchase
                    </Link>
                </Button>
            </PageHeader>

            {/* Quick Actions */}
            <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
                <QuickAction
                    icon={IconCashRegister}
                    label="Purchase"
                    href={purchasesIndex.url()}
                    color="bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-300"
                />
                <QuickAction
                    icon={IconPackage}
                    label="Inventory"
                    href="/inventory"
                    color="bg-violet-50 text-violet-600 dark:bg-violet-900/20 dark:text-violet-300"
                />
                <QuickAction
                    icon={IconShoppingCart}
                    label="Sell Medicine"
                    href={salesCreate.url()}
                    color="bg-sky-50 text-sky-600 dark:bg-sky-900/20 dark:text-sky-300"
                />
            </div>

            {/* Statistics */}
            <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Today's Sales"
                    value={formatCurrency(totals.sales.today)}
                    description="Total revenue today"
                    icon={IconTrendingUp}
                    variant="primary"
                />
                <StatCard
                    title="Pending Prescriptions"
                    value={pendingPrescriptions}
                    description="Awaiting dispensation"
                    icon={IconClipboardList}
                />
                <StatCard
                    title="Low Stock"
                    value={lowStockMedicines.length}
                    description="Items below reorder level"
                    icon={IconAlertTriangle}
                    variant="warning"
                />
                <StatCard
                    title="Revenue"
                    value={formatCurrency(stats.sales_value)}
                    description="In selected period"
                    icon={IconBuildingHospital}
                    variant="success"
                />
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <Card className="h-full min-h-0 lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Sales vs Purchases</CardTitle>
                        <CardDescription>
                            Compare medicine sales and purchase spending over
                            time.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex min-h-0 flex-1 flex-col">
                        <div className="min-h-0 flex-1 w-full">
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
                                        name="Sales"
                                        stroke="#2EA8DF"
                                        strokeWidth={3}
                                        dot={{ r: 4, fill: '#2EA8DF' }}
                                        activeDot={{ r: 6 }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="purchases"
                                        name="Purchases"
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
                            <CardDescription>Inventory Value</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold tracking-tight text-brand-700 dark:text-brand-300">
                                {formatCurrency(inventoryValue)}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Total stock assets
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>
                                Top Selling Medicine
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {topMedicine ? (
                                <>
                                    <p className="text-lg font-bold uppercase">
                                        {topMedicine.name.toUpperCase()}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {topMedicine.quantity} units sold
                                    </p>
                                </>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    No sales in this period
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>
                                Day / Week / Month
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Sales
                                </p>
                                <p className="font-semibold">
                                    {formatCurrency(totals.sales.today)} /{' '}
                                    {formatCurrency(totals.sales.week)} /{' '}
                                    {formatCurrency(totals.sales.month)}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Purchases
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
                <Card className="mt-8 border-l-4 border-l-warning">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2">
                                <IconAlertTriangle className="h-5 w-5 text-warning" />
                                Awaiting Dispense
                            </CardTitle>
                            <CardDescription>
                                Medicines sent by doctors that have not been
                                dispensed yet.
                            </CardDescription>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                            <Link href={prescriptionsIndex()}>
                                <IconClipboardList className="mr-2 h-4 w-4" />
                                View All
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <DataTable>
                            <DataTableHeader>
                                <DataTableRow>
                                    <DataTableHead>Patient</DataTableHead>
                                    <DataTableHead>Medication</DataTableHead>
                                    <DataTableHead>Sent</DataTableHead>
                                    <DataTableHead className="text-right">
                                        Action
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
                                                  ).toLocaleString()
                                                : '—'}
                                        </DataTableCell>
                                        <DataTableCell className="text-right">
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
                                                    Open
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

            <div className="mt-8 grid gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Prescription Queue</CardTitle>
                            <CardDescription>
                                Orders to prepare and dispense.
                            </CardDescription>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/prescriptions">
                                <IconClipboardList className="mr-2 h-4 w-4" />
                                View All
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {prescriptionQueue.length === 0 ? (
                            <EmptyState
                                icon={IconPill}
                                title="No prescriptions in queue"
                                description="Start by recording a purchase or selling medicine over the counter."
                                action={{
                                    label: 'Record Purchase',
                                    href: purchasesCreate.url(),
                                }}
                            />
                        ) : (
                            <DataTable>
                                <DataTableHeader>
                                    <DataTableRow>
                                        <DataTableHead>Patient</DataTableHead>
                                        <DataTableHead>
                                            Medication
                                        </DataTableHead>
                                        <DataTableHead>Status</DataTableHead>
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
                        <CardTitle>External Sales</CardTitle>
                        <CardDescription>
                            Sell medicine or record external prescriptions.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <EmptyState
                            icon={IconShoppingCart}
                            title="No external sales yet"
                            description="Start by creating your first sale."
                            action={{
                                label: 'New Sale',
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
                                Inventory Alerts
                            </CardTitle>
                            <CardDescription>
                                Medicines below reorder level.
                            </CardDescription>
                        </div>
                        <Button size="sm" asChild>
                            <Link href="/medicines">
                                <IconPlus className="mr-2 h-4 w-4" />
                                Add Stock
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <DataTable>
                            <DataTableHeader>
                                <DataTableRow>
                                    <DataTableHead>Medicine</DataTableHead>
                                    <DataTableHead>Stock</DataTableHead>
                                    <DataTableHead>Reorder Level</DataTableHead>
                                    <DataTableHead className="text-right">
                                        Value
                                    </DataTableHead>
                                </DataTableRow>
                            </DataTableHeader>
                            <DataTableBody>
                                {lowStockMedicines.map((medicine) => (
                                    <DataTableRow key={medicine.id}>
                                        <DataTableCell className="font-medium uppercase">
                                            {medicine.name.toUpperCase()}
                                        </DataTableCell>
                                        <DataTableCell>
                                            <span className="font-semibold text-danger">
                                                {medicine.stock_quantity}
                                            </span>{' '}
                                            {medicine.unit}
                                        </DataTableCell>
                                        <DataTableCell>
                                            {medicine.reorder_level}
                                        </DataTableCell>
                                        <DataTableCell className="text-right">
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
        </>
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
