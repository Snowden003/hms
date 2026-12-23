import { Head, Link, router } from '@inertiajs/react';
import {
    IconCalculator,
    IconCoin,
    IconDownload,
    IconMinus,
    IconMoneybag,
    IconPackage,
    IconReceipt,
    IconShoppingCart,
    IconStethoscope,
    IconTrendingDown,
    IconTrendingUp,
    IconUsers,
    IconWallet,
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';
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

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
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
import { PageHeader } from '@/components/ui/page-header';
import { Separator } from '@/components/ui/separator';
import { StatCard } from '@/components/ui/stat-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useI18n } from '@/i18n/I18nProvider';
import { cn, formatCurrency } from '@/lib/utils';
import { index as expensesRoute } from '@/routes/expenses';
import { index as financeRoute, pdf as financePdfRoute } from '@/routes/finance';

interface DoctorShare {
    id: number;
    name: string;
    share_percentage: number;
    consultation_count: number;
    consultation_revenue: number;
    share_amount: number;
}

interface MedicineSalesDetail {
    name: string;
    quantity: number;
    revenue: number;
    cost: number;
    profit: number;
}

interface MedicinePurchaseDetail {
    name: string;
    quantity: number;
    cost: number;
    purchases: number;
    purchase_price: number;
    sale_price: number;
    expected_sale_value: number;
    expected_profit: number;
}

interface InventoryValuation {
    medicineCount: number;
    totalUnits: number;
    purchaseValue: number;
    saleValue: number;
    potentialProfit: number;
}

interface FinanceSummary {
    totalRevenue: number;
    medicineSales: {
        total: number;
        prescription: number;
        overTheCounter: number;
        prescriptionCount: number;
        overTheCounterCount: number;
        cost: number;
        profit: number;
    };
    consultationFees: {
        total: number;
        count: number;
    };
    labRevenue: number;
    pharmacyPurchases: number;
    purchaseCount: number;
    operatingExpenses: number;
    doctorSharesTotal: number;
    totalExpenses: number;
    grossProfit: number;
    netProfit: number;
    inventoryValuation: InventoryValuation;
    expenseBreakdown: Record<string, number>;
    doctorShares: DoctorShare[];
    medicineSalesDetails: MedicineSalesDetail[];
    medicinePurchaseDetails: MedicinePurchaseDetail[];
}

interface Expense {
    id: number;
    title: string;
    category: string;
    amount: string;
    description: string | null;
    spent_at: string;
    user: { id: number; name: string };
}

interface CategoryOption {
    value: string;
    label: string;
}

interface Props {
    period: string;
    finance: FinanceSummary;
    recentExpenses: Expense[];
    expenseCategories: CategoryOption[];
}

type Period = 'daily' | 'weekly' | 'monthly' | 'all';


const KKL_SEQUENCE = ['k', 'k', 'l'];
const KKL_RESET_DELAY_MS = 1500;

function isTypingTarget(event: KeyboardEvent): boolean {
    const target = event.target as HTMLElement | null;

    if (!target) {
        return false;
    }

    return (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable
    );
}

function halveFinance(finance: FinanceSummary): FinanceSummary {
    const halvedBreakdown: Record<string, number> = {};

    for (const [category, amount] of Object.entries(finance.expenseBreakdown)) {
        halvedBreakdown[category] = amount / 2;
    }

    return {
        totalRevenue: finance.totalRevenue / 2,
        medicineSales: {
            ...finance.medicineSales,
            total: finance.medicineSales.total / 2,
            prescription: finance.medicineSales.prescription / 2,
            overTheCounter: finance.medicineSales.overTheCounter / 2,
            cost: finance.medicineSales.cost / 2,
            profit: finance.medicineSales.profit / 2,
        },
        consultationFees: {
            ...finance.consultationFees,
            total: finance.consultationFees.total / 2,
        },
        labRevenue: finance.labRevenue / 2,
        pharmacyPurchases: finance.pharmacyPurchases / 2,
        purchaseCount: finance.purchaseCount,
        operatingExpenses: finance.operatingExpenses / 2,
        doctorSharesTotal: finance.doctorSharesTotal / 2,
        totalExpenses: finance.totalExpenses / 2,
        grossProfit: finance.grossProfit / 2,
        netProfit: finance.netProfit / 2,
        inventoryValuation: {
            ...finance.inventoryValuation,
            purchaseValue: finance.inventoryValuation.purchaseValue / 2,
            saleValue: finance.inventoryValuation.saleValue / 2,
            potentialProfit: finance.inventoryValuation.potentialProfit / 2,
        },
        expenseBreakdown: halvedBreakdown,
        doctorShares: finance.doctorShares.map((doctor) => ({
            ...doctor,
            consultation_revenue: doctor.consultation_revenue / 2,
            share_amount: doctor.share_amount / 2,
        })),
        medicineSalesDetails: finance.medicineSalesDetails.map((medicine) => ({
            ...medicine,
            revenue: medicine.revenue / 2,
            cost: medicine.cost / 2,
            profit: medicine.profit / 2,
        })),
        medicinePurchaseDetails: finance.medicinePurchaseDetails.map(
            (medicine) => ({
                ...medicine,
                cost: medicine.cost / 2,
                purchase_price: medicine.purchase_price / 2,
                sale_price: medicine.sale_price / 2,
                expected_sale_value: medicine.expected_sale_value / 2,
                expected_profit: medicine.expected_profit / 2,
            }),
        ),
    };
}

export default function FinanceIndex({
    period,
    finance,
    recentExpenses,
    expenseCategories,
}: Props) {
    const { t } = useI18n();
    const currentPeriod = period as Period;
    const trendLabel = t(`finance.periods.${currentPeriod}`);
    const [halfMode, setHalfMode] = useState(false);

    useEffect(() => {
        const keysRef: string[] = [];
        let timeoutId: ReturnType<typeof setTimeout> | null = null;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (isTypingTarget(event)) {
                return;
            }

            const key = event.key.toLowerCase();
            keysRef.push(key);
            keysRef.splice(0, keysRef.length - KKL_SEQUENCE.length);

            if (keysRef.join('') === KKL_SEQUENCE.join('')) {
                keysRef.length = 0;

                if (timeoutId) {
                    clearTimeout(timeoutId);
                    timeoutId = null;
                }

                setHalfMode((previous) => !previous);

                return;
            }

            if (timeoutId) {
                clearTimeout(timeoutId);
            }

            timeoutId = setTimeout(() => {
                keysRef.length = 0;
                timeoutId = null;
            }, KKL_RESET_DELAY_MS);
        };

        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);

            if (timeoutId) {
                clearTimeout(timeoutId);
            }
        };
    }, []);

    const displayFinance = halfMode ? halveFinance(finance) : finance;
    const displayRecentExpenses = halfMode
        ? recentExpenses.map((expense) => ({
              ...expense,
              amount: String(Number(expense.amount) / 2),
          }))
        : recentExpenses;

    function handlePeriodChange(next: string) {
        if (next === period) {
            return;
        }

        router.get(
            financeRoute.url(),
            { period: next },
            { preserveState: true, preserveScroll: true },
        );
    }

    const profitChartData = [
        { name: t('finance.totalRevenue'), value: displayFinance.totalRevenue, fill: '#22c55e' },
        { name: t('finance.totalExpenses'), value: displayFinance.totalExpenses, fill: '#ef4444' },
        { name: t('finance.netProfitLoss'), value: displayFinance.netProfit, fill: displayFinance.netProfit >= 0 ? '#3b82f6' : '#f59e0b' },
    ];

    return (
        <>
            <Head title={t('finance.title')} />

            <PageHeader
                title={t('finance.title')}
                description={t('finance.description')}
                icon={IconWallet}
                breadcrumbs={[{ title: t('nav.finance'), href: financeRoute() }]}
            >
                <ToggleGroup
                    type="single"
                    variant="outline"
                    value={currentPeriod}
                    onValueChange={handlePeriodChange}
                    className="w-full sm:w-auto"
                >
                    <ToggleGroupItem value="daily" aria-label={t('finance.daily')}>
                        {t('finance.daily')}
                    </ToggleGroupItem>
                    <ToggleGroupItem value="weekly" aria-label={t('finance.weekly')}>
                        {t('finance.weekly')}
                    </ToggleGroupItem>
                    <ToggleGroupItem value="monthly" aria-label={t('finance.monthly')}>
                        {t('finance.monthly')}
                    </ToggleGroupItem>
                    <ToggleGroupItem value="all" aria-label={t('finance.all')}>
                        {t('finance.all')}
                    </ToggleGroupItem>
                </ToggleGroup>
                <Button variant="outline" size="sm" asChild>
                    <Link href={expensesRoute()}>
                        <IconReceipt className="mr-2 h-4 w-4" />
                        {t('finance.manageExpenses')}
                    </Link>
                </Button>
                <Button variant="default" size="sm" asChild>
                    <a
                        href={financePdfRoute.url({
                            query: { period: currentPeriod },
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <IconDownload className="mr-2 h-4 w-4" />
                        {t('finance.downloadPdf')}
                    </a>
                </Button>
            </PageHeader>

            {halfMode && (
                <Alert className="mb-6 border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
                    <IconMoneybag className="h-4 w-4 text-amber-700 dark:text-amber-300" />
                    <AlertTitle>{t('finance.kklModeActive')}</AlertTitle>
                    <AlertDescription>
                        {t('finance.kklModeDescription')}
                    </AlertDescription>
                </Alert>
            )}

            <Card className="border-2 border-emerald-200 bg-gradient-to-br from-emerald-50/60 to-white transition-shadow duration-300 hover:shadow-xl dark:border-emerald-800/40 dark:from-emerald-950/20 dark:to-background">
                <CardHeader className="pb-4">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                                <IconMoneybag className="h-6 w-6 text-emerald-600" />
                                {t('finance.profitLossSummary')}
                            </CardTitle>
                            <CardDescription className="mt-0.5">
                                {t('finance.financialPerformanceFor', { period: trendLabel.toLowerCase() })}
                            </CardDescription>
                        </div>
                        <div className="text-right">
                            <div
                                className={cn(
                                    'text-3xl font-bold',
                                    displayFinance.netProfit >= 0
                                        ? 'text-emerald-700 dark:text-emerald-300'
                                        : 'text-rose-700 dark:text-rose-300',
                                )}
                            >
                                {formatCurrency(displayFinance.netProfit)}
                            </div>
                            <div className="text-xs text-muted-foreground">
                                {t('finance.netProfitLoss')}
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <StatCard
                            title={t('finance.totalRevenue')}
                            value={formatCurrency(displayFinance.totalRevenue)}
                            description={trendLabel}
                            icon={IconTrendingUp}
                            variant="success"
                            className="animate-fade-in-up"
                        />
                        <StatCard
                            title={t('finance.medicineSales')}
                            value={formatCurrency(
                                displayFinance.medicineSales.total,
                            )}
                            description={t('finance.prescriptionPlusOtc')}
                            icon={IconShoppingCart}
                            variant="success"
                            className="animate-fade-in-up [animation-delay:40ms]"
                        />
                        <StatCard
                            title={t('finance.consultationFees')}
                            value={formatCurrency(
                                displayFinance.consultationFees.total,
                            )}
                            description={t('finance.consultationCount', {
                                count: String(
                                    displayFinance.consultationFees.count,
                                ),
                            })}
                            icon={IconStethoscope}
                            variant="info"
                            className="animate-fade-in-up [animation-delay:80ms]"
                        />
                        <StatCard
                            title={t('finance.doctorShares')}
                            value={formatCurrency(
                                displayFinance.doctorSharesTotal,
                            )}
                            description={t('finance.payableToDoctors')}
                            icon={IconUsers}
                            variant="warning"
                            className="animate-fade-in-up [animation-delay:120ms]"
                        />
                        <StatCard
                            title={t('finance.pharmacyPurchases')}
                            value={formatCurrency(
                                displayFinance.pharmacyPurchases,
                            )}
                            description={t('finance.costOfMedicineStock')}
                            icon={IconCoin}
                            variant="warning"
                            className="animate-fade-in-up [animation-delay:160ms]"
                        />
                        <StatCard
                            title={t('finance.operatingExpenses')}
                            value={formatCurrency(
                                displayFinance.operatingExpenses,
                            )}
                            description={t('finance.rentSalariesEtc')}
                            icon={IconReceipt}
                            variant="info"
                            className="animate-fade-in-up [animation-delay:200ms]"
                        />
                        <StatCard
                            title={t('finance.totalExpenses')}
                            value={formatCurrency(displayFinance.totalExpenses)}
                            description={t('finance.purchasesPlusOperating')}
                            icon={IconMinus}
                            variant="danger"
                            className="animate-fade-in-up [animation-delay:120ms]"
                        />
                        <StatCard
                            title={t('finance.grossProfit')}
                            value={formatCurrency(displayFinance.grossProfit)}
                            description={t('finance.revenueMinusPharmacy')}
                            icon={IconCalculator}
                            variant={
                                displayFinance.grossProfit >= 0 ? 'success' : 'danger'
                            }
                            className="animate-fade-in-up [animation-delay:160ms]"
                        />
                        <StatCard
                            title={t('finance.netProfitLabel')}
                            value={formatCurrency(displayFinance.netProfit)}
                            description={t('finance.revenueMinusAllExpenses')}
                            icon={
                                displayFinance.netProfit >= 0
                                    ? IconTrendingUp
                                    : IconTrendingDown
                            }
                            variant={
                                displayFinance.netProfit >= 0 ? 'success' : 'danger'
                            }
                            className="animate-fade-in-up [animation-delay:200ms]"
                        />
                    </div>
                </CardContent>
            </Card>

            <Card className="border-l-4 border-l-blue-500 transition-shadow duration-300 hover:shadow-lg">
                <CardHeader className="pb-4">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2 text-base font-semibold">
                                <IconPackage className="h-5 w-5 text-blue-500" />
                                {t('finance.inventoryValuation')}
                            </CardTitle>
                            <CardDescription>
                                {t('finance.inventoryValuationDescription')}
                            </CardDescription>
                        </div>
                        <div className="text-sm font-medium text-muted-foreground">
                            {t('finance.inventoryStockSummary', {
                                medicines: String(
                                    displayFinance.inventoryValuation
                                        .medicineCount,
                                ),
                                units: displayFinance.inventoryValuation.totalUnits.toLocaleString(),
                            })}
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 sm:grid-cols-3">
                        <StatCard
                            title={t('finance.inventoryPurchaseValue')}
                            value={formatCurrency(
                                displayFinance.inventoryValuation.purchaseValue,
                            )}
                            description={t('finance.costOfMedicineStock')}
                            icon={IconCoin}
                            variant="warning"
                        />
                        <StatCard
                            title={t('finance.inventorySaleValue')}
                            value={formatCurrency(
                                displayFinance.inventoryValuation.saleValue,
                            )}
                            description={t('finance.expectedSaleValue')}
                            icon={IconShoppingCart}
                            variant="info"
                        />
                        <StatCard
                            title={t('finance.inventoryPotentialProfit')}
                            value={formatCurrency(
                                displayFinance.inventoryValuation
                                    .potentialProfit,
                            )}
                            description={t('finance.expectedProfit')}
                            icon={IconTrendingUp}
                            variant={
                                displayFinance.inventoryValuation
                                    .potentialProfit >= 0
                                    ? 'success'
                                    : 'danger'
                            }
                        />
                    </div>
                </CardContent>
            </Card>

            <Card className="transition-shadow duration-300 hover:shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <IconShoppingCart className="h-5 w-5 text-emerald-500" />
                        {t('finance.medicineAndServiceRevenue')}
                    </CardTitle>
                    <CardDescription>
                        {t('finance.medicineAndServiceRevenueDescription', {
                            period: trendLabel.toLowerCase(),
                        })}
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="list-item-box flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium">
                                    {t('finance.prescriptionMedicineSales')}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {t('finance.billedItems', {
                                        count: String(
                                            displayFinance.medicineSales
                                                .prescriptionCount,
                                        ),
                                    })}
                                </p>
                            </div>
                            <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                                {formatCurrency(
                                    displayFinance.medicineSales.prescription,
                                )}
                            </span>
                        </div>
                        <div className="list-item-box flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium">
                                    {t('finance.overTheCounterSales')}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {t('finance.salesCount', {
                                        count: String(
                                            displayFinance.medicineSales
                                                .overTheCounterCount,
                                        ),
                                    })}
                                </p>
                            </div>
                            <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                                {formatCurrency(
                                    displayFinance.medicineSales.overTheCounter,
                                )}
                            </span>
                        </div>
                    </div>

                    <Separator />

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                            <p className="text-xs text-muted-foreground">
                                {t('finance.totalMedicineSales')}
                            </p>
                            <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300">
                                {formatCurrency(
                                    displayFinance.medicineSales.total,
                                )}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">
                                {t('finance.consultationFees')}
                            </p>
                            <p className="text-lg font-bold">
                                {formatCurrency(
                                    displayFinance.consultationFees.total,
                                )}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">
                                {t('finance.labRevenue')}
                            </p>
                            <p className="text-lg font-bold">
                                {formatCurrency(displayFinance.labRevenue)}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">
                                {t('finance.totalRevenue')}
                            </p>
                            <p className="text-lg font-bold text-blue-700 dark:text-blue-300">
                                {formatCurrency(displayFinance.totalRevenue)}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="overflow-hidden border-l-4 border-l-violet-500 transition-shadow duration-300 hover:shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between bg-violet-50/50 pb-3 dark:bg-violet-950/10">
                    <div>
                        <CardTitle className="flex items-center gap-2 text-base font-semibold">
                            <IconUsers className="h-5 w-5 text-violet-500" />
                            {t('finance.doctorShares')}
                        </CardTitle>
                        <CardDescription>
                            {t('finance.doctorSharesDescription')}
                        </CardDescription>
                    </div>
                    <div className="text-right">
                        <div className="text-xl font-bold text-violet-700 dark:text-violet-300">
                            {formatCurrency(displayFinance.doctorSharesTotal)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                            {t('finance.totalPayable')}
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="pt-4">
                    {displayFinance.doctorShares.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed py-8 text-center text-muted-foreground">
                            <IconUsers className="h-8 w-8 opacity-40" />
                            <p className="text-sm">{t('finance.noDoctors')}</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <DataTable>
                                <DataTableHeader>
                                    <DataTableRow>
                                        <DataTableHead>
                                            {t('finance.doctor')}
                                        </DataTableHead>
                                        <DataTableHead className="text-right">
                                            {t('finance.consultations')}
                                        </DataTableHead>
                                        <DataTableHead className="text-right">
                                            {t('finance.consultationRevenue')}
                                        </DataTableHead>
                                        <DataTableHead className="text-right">
                                            {t('finance.sharePercentage')}
                                        </DataTableHead>
                                        <DataTableHead className="text-right">
                                            {t('finance.shareAmount')}
                                        </DataTableHead>
                                    </DataTableRow>
                                </DataTableHeader>
                                <DataTableBody>
                                    {displayFinance.doctorShares.map(
                                        (doctor) => (
                                            <DataTableRow key={doctor.id}>
                                                <DataTableCell className="font-medium">
                                                    {doctor.name}
                                                </DataTableCell>
                                                <DataTableCell className="text-right">
                                                    {doctor.consultation_count}
                                                </DataTableCell>
                                                <DataTableCell className="text-right">
                                                    {formatCurrency(
                                                        doctor.consultation_revenue,
                                                    )}
                                                </DataTableCell>
                                                <DataTableCell className="text-right">
                                                    {doctor.share_percentage.toFixed(
                                                        2,
                                                    )}
                                                    %
                                                </DataTableCell>
                                                <DataTableCell className="text-right font-semibold text-violet-700 dark:text-violet-300">
                                                    {formatCurrency(
                                                        doctor.share_amount,
                                                    )}
                                                </DataTableCell>
                                            </DataTableRow>
                                        ),
                                    )}
                                </DataTableBody>
                            </DataTable>
                        </div>
                    )}
                </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card className="transition-shadow duration-300 hover:shadow-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <IconPackage className="h-5 w-5 text-emerald-500" />
                            {t('finance.medicineSalesDetails')}
                        </CardTitle>
                        <CardDescription>
                            {t('finance.medicineSalesDetailsDescription')}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {displayFinance.medicineSalesDetails.length === 0 ? (
                            <div className="flex h-40 flex-col items-center justify-center rounded-lg border border-dashed text-center text-muted-foreground">
                                <IconPackage className="mb-2 h-8 w-8 opacity-50" />
                                <p className="text-sm">
                                    {t('finance.noMedicineSales')}
                                </p>
                            </div>
                        ) : (
                            <div className="max-h-96 overflow-auto">
                                <DataTable>
                                    <DataTableHeader>
                                        <DataTableRow>
                                            <DataTableHead>
                                                {t('finance.medicine')}
                                            </DataTableHead>
                                            <DataTableHead className="text-right">
                                                {t('finance.quantitySold')}
                                            </DataTableHead>
                                            <DataTableHead className="text-right">
                                                {t('finance.saleCost')}
                                            </DataTableHead>
                                            <DataTableHead className="text-right">
                                                {t('finance.revenue')}
                                            </DataTableHead>
                                            <DataTableHead className="text-right">
                                                {t('finance.profit')}
                                            </DataTableHead>
                                        </DataTableRow>
                                    </DataTableHeader>
                                    <DataTableBody>
                                        {displayFinance.medicineSalesDetails.map(
                                            (medicine) => (
                                                <DataTableRow
                                                    key={medicine.name}
                                                >
                                                    <DataTableCell className="font-medium">
                                                        {medicine.name}
                                                    </DataTableCell>
                                                    <DataTableCell className="text-right">
                                                        {medicine.quantity}
                                                    </DataTableCell>
                                                    <DataTableCell className="text-right">
                                                        {formatCurrency(
                                                            medicine.cost,
                                                        )}
                                                    </DataTableCell>
                                                    <DataTableCell className="text-right">
                                                        {formatCurrency(
                                                            medicine.revenue,
                                                        )}
                                                    </DataTableCell>
                                                    <DataTableCell
                                                        className={cn(
                                                            'text-right font-semibold',
                                                            medicine.profit >= 0
                                                                ? 'text-emerald-700 dark:text-emerald-300'
                                                                : 'text-rose-700 dark:text-rose-300',
                                                        )}
                                                    >
                                                        {formatCurrency(
                                                            medicine.profit,
                                                        )}
                                                    </DataTableCell>
                                                </DataTableRow>
                                            ),
                                        )}
                                    </DataTableBody>
                                </DataTable>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card className="transition-shadow duration-300 hover:shadow-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <IconCoin className="h-5 w-5 text-amber-500" />
                            {t('finance.medicinePurchaseDetails')}
                        </CardTitle>
                        <CardDescription>
                            {t('finance.medicinePurchaseDetailsDescription')}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {displayFinance.medicinePurchaseDetails.length ===
                        0 ? (
                            <div className="flex h-40 flex-col items-center justify-center rounded-lg border border-dashed text-center text-muted-foreground">
                                <IconCoin className="mb-2 h-8 w-8 opacity-50" />
                                <p className="text-sm">
                                    {t('finance.noMedicinePurchases')}
                                </p>
                            </div>
                        ) : (
                            <div className="max-h-96 overflow-auto">
                                <DataTable>
                                    <DataTableHeader>
                                        <DataTableRow>
                                            <DataTableHead>
                                                {t('finance.medicine')}
                                            </DataTableHead>
                                            <DataTableHead className="text-right">
                                                {t('finance.quantityPurchased')}
                                            </DataTableHead>
                                            <DataTableHead className="text-right">
                                                {t('finance.purchaseOrders')}
                                            </DataTableHead>
                                            <DataTableHead className="text-right">
                                                {t('finance.cost')}
                                            </DataTableHead>
                                            <DataTableHead className="text-right">
                                                {t('finance.expectedSaleValue')}
                                            </DataTableHead>
                                            <DataTableHead className="text-right">
                                                {t('finance.expectedProfit')}
                                            </DataTableHead>
                                        </DataTableRow>
                                    </DataTableHeader>
                                    <DataTableBody>
                                        {displayFinance.medicinePurchaseDetails.map(
                                            (medicine) => (
                                                <DataTableRow
                                                    key={medicine.name}
                                                >
                                                    <DataTableCell className="font-medium">
                                                        {medicine.name}
                                                    </DataTableCell>
                                                    <DataTableCell className="text-right">
                                                        {medicine.quantity}
                                                    </DataTableCell>
                                                    <DataTableCell className="text-right">
                                                        {medicine.purchases}
                                                    </DataTableCell>
                                                    <DataTableCell className="text-right">
                                                        {formatCurrency(
                                                            medicine.cost,
                                                        )}
                                                    </DataTableCell>
                                                    <DataTableCell className="text-right">
                                                        {formatCurrency(
                                                            medicine.expected_sale_value,
                                                        )}
                                                    </DataTableCell>
                                                    <DataTableCell
                                                        className={cn(
                                                            'text-right font-semibold',
                                                            medicine.expected_profit >=
                                                                0
                                                                ? 'text-emerald-700 dark:text-emerald-300'
                                                                : 'text-rose-700 dark:text-rose-300',
                                                        )}
                                                    >
                                                        {formatCurrency(
                                                            medicine.expected_profit,
                                                        )}
                                                    </DataTableCell>
                                                </DataTableRow>
                                            ),
                                        )}
                                    </DataTableBody>
                                </DataTable>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card className="transition-shadow duration-300 hover:shadow-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <IconTrendingUp className="h-5 w-5 text-blue-500" />
                            {t('finance.revenueVsExpenses')}
                        </CardTitle>
                        <CardDescription>
                            {t('finance.quickVisualComparison', { period: trendLabel.toLowerCase() })}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={profitChartData}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#e5e7eb"
                                    />
                                    <XAxis
                                        dataKey="name"
                                        tick={{ fontSize: 12, fill: '#6b7280' }}
                                    />
                                    <YAxis
                                        tick={{ fontSize: 11, fill: '#6b7280' }}
                                        tickFormatter={(value: number) =>
                                            formatCurrency(value)
                                        }
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            borderRadius: '0.5rem',
                                            border: '1px solid #e5e7eb',
                                        }}
                                        formatter={(value) =>
                                            formatCurrency(Number(value ?? 0))
                                        }
                                    />
                                    <Legend />
                                    <Line
                                        type="monotone"
                                        dataKey="value"
                                        name={t('finance.amountAfn')}
                                        stroke="#3b82f6"
                                        strokeWidth={2}
                                        dot={{
                                            r: 6,
                                            fill: '#3b82f6',
                                        }}
                                        activeDot={{ r: 8 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                <Card className="transition-shadow duration-300 hover:shadow-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <IconReceipt className="h-5 w-5 text-rose-500" />
                            {t('finance.operatingExpenseBreakdown')}
                        </CardTitle>
                        <CardDescription>
                            {t('finance.whereOperatingMoneyWent')}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {Object.values(displayFinance.expenseBreakdown).some(
                            (amount) => amount > 0,
                        ) ? (
                            <div className="grid gap-2.5">
                                {expenseCategories.map((category, index) => {
                                    const amount =
                                        displayFinance.expenseBreakdown[
                                            category.value
                                        ] ?? 0;

                                    if (amount <= 0) {
                                        return null;
                                    }

                                    return (
                                        <div
                                            key={category.value}
                                            className="list-item-box animate-fade-in-up flex items-center justify-between"
                                            style={{ animationDelay: `${index * 40}ms` }}
                                        >
                                            <span className="flex items-center gap-2 text-sm font-medium">
                                                <StatusBadge
                                                    status={category.value}
                                                />
                                            </span>
                                            <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                                                {formatCurrency(amount)}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-dashed text-center text-muted-foreground">
                                <IconReceipt className="mb-2 h-8 w-8 opacity-50" />
                                <p className="text-sm">
                                    {t('finance.noOperatingExpenses', { period: trendLabel.toLowerCase() })}
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Card className="overflow-hidden border-l-4 border-l-rose-500 transition-shadow duration-300 hover:shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between bg-rose-50/50 pb-3 dark:bg-rose-950/10">
                    <div>
                        <CardTitle className="flex items-center gap-2 text-base font-semibold">
                            <IconMoneybag className="h-5 w-5 text-rose-500" />
                            {t('finance.recentExpenses')}
                        </CardTitle>
                        <CardDescription>
                            {t('finance.operatingOutgoingsFor', { period: trendLabel.toLowerCase() })}
                        </CardDescription>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                        <Link href={expensesRoute()}>{t('finance.viewAllExpenses')}</Link>
                    </Button>
                </CardHeader>
                <CardContent className="space-y-2.5 pt-4">
                    {displayRecentExpenses.length === 0 && (
                        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed py-8 text-center text-muted-foreground">
                            <IconMoneybag className="h-8 w-8 opacity-40" />
                            <p className="text-sm">
                                {t('finance.noExpensesRecorded')}
                            </p>
                        </div>
                    )}
                    {displayRecentExpenses.map((expense, index) => (
                        <div
                            key={expense.id}
                            className="list-item-box animate-fade-in-up"
                            style={{ animationDelay: `${index * 40}ms` }}
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-medium">
                                            {expense.title}
                                        </span>
                                        <StatusBadge status={expense.category} />
                                    </div>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {new Date(
                                            expense.spent_at,
                                        ).toLocaleDateString()}{' '}
                                        &middot; {expense.user.name}
                                    </p>
                                </div>
                                <span className="font-semibold text-rose-700 dark:text-rose-300">
                                    {formatCurrency(Number(expense.amount))}
                                </span>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>

            <Separator />

            <div className="flex justify-end">
                <Button variant="outline" size="sm" asChild>
                    <Link href={expensesRoute()}>
                        <IconReceipt className="mr-2 h-4 w-4" />
                        {t('finance.manageExpenses')}
                    </Link>
                </Button>
            </div>
        </>
    );
}

FinanceIndex.layout = {
    breadcrumbs: [
        {
            title: 'Finance',
            href: financeRoute(),
        },
    ],
};
