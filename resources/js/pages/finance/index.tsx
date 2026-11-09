import { Head, Link, router } from '@inertiajs/react';
import {
    IconCalculator,
    IconCoin,
    IconDownload,
    IconMinus,
    IconMoneybag,
    IconReceipt,
    IconTrendingDown,
    IconTrendingUp,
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
import { PageHeader } from '@/components/ui/page-header';
import { Separator } from '@/components/ui/separator';
import { StatCard } from '@/components/ui/stat-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useI18n } from '@/i18n/I18nProvider';
import { cn, formatCurrency } from '@/lib/utils';
import { index as expensesRoute } from '@/routes/expenses';
import { index as financeRoute, pdf as financePdfRoute } from '@/routes/finance';

interface FinanceSummary {
    totalRevenue: number;
    pharmacyPurchases: number;
    operatingExpenses: number;
    totalExpenses: number;
    grossProfit: number;
    netProfit: number;
    expenseBreakdown: Record<string, number>;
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

type Period = 'daily' | 'weekly' | 'monthly';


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
        pharmacyPurchases: finance.pharmacyPurchases / 2,
        operatingExpenses: finance.operatingExpenses / 2,
        totalExpenses: finance.totalExpenses / 2,
        grossProfit: finance.grossProfit / 2,
        netProfit: finance.netProfit / 2,
        expenseBreakdown: halvedBreakdown,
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
                            title={t('finance.pharmacyPurchases')}
                            value={formatCurrency(
                                displayFinance.pharmacyPurchases,
                            )}
                            description={t('finance.costOfMedicineStock')}
                            icon={IconCoin}
                            variant="warning"
                            className="animate-fade-in-up [animation-delay:40ms]"
                        />
                        <StatCard
                            title={t('finance.operatingExpenses')}
                            value={formatCurrency(
                                displayFinance.operatingExpenses,
                            )}
                            description={t('finance.rentSalariesEtc')}
                            icon={IconReceipt}
                            variant="info"
                            className="animate-fade-in-up [animation-delay:80ms]"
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
