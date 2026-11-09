import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    IconCalculator,
    IconPlus,
    IconReceipt,
    IconSearch,
    IconTrash,
} from '@tabler/icons-react';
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
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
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
import { StatusBadge } from '@/components/ui/status-badge';
import { useI18n } from '@/i18n/I18nProvider';
import { formatCurrency } from '@/lib/utils';
import { index as expensesRoute } from '@/routes/expenses';
import { destroy as destroyExpenseRoute, store as storeExpenseRoute } from '@/routes/expenses';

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
    expenses: {
        data: Expense[];
        next_page_url: string | null;
        prev_page_url: string | null;
    };
    filters: { search?: string; category?: string };
    categories: CategoryOption[];
}

export default function ExpensesIndex({
    expenses: expenseList,
    filters,
    categories,
}: Props) {
    const { t } = useI18n();
    const [addOpen, setAddOpen] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        title: '',
        category: '',
        amount: '',
        description: '',
        spent_at: new Date().toISOString().split('T')[0],
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post(storeExpenseRoute.url(), {
            onSuccess: () => {
                reset();
                setAddOpen(false);
            },
        });
    }

    function handleDelete(id: number) {
        if (confirm(t('expenses.deleteConfirm'))) {
            router.delete(destroyExpenseRoute.url({ expense: id }));
        }
    }

    return (
        <>
            <Head title={t('expenses.title')} />

            <PageHeader
                title={t('expenses.title')}
                description={t('expenses.description')}
                icon={IconReceipt}
                breadcrumbs={[{ title: t('expenses.title'), href: expensesRoute() }]}
            >
                <Button onClick={() => setAddOpen(true)}>
                    <IconPlus className="mr-2 h-4 w-4" />
                    {t('expenses.addExpense')}
                </Button>
            </PageHeader>

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <IconSearch className="h-5 w-5" />
                        {t('expenses.searchExpenses')}
                    </CardTitle>
                    <CardDescription>
                        {t('expenses.searchDescription')}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form
                        method="get"
                        action={expensesRoute.url()}
                        className="flex flex-col gap-3 sm:flex-row"
                    >
                        <div className="relative flex-1">
                            <IconSearch className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                name="search"
                                defaultValue={filters.search}
                                placeholder={t('expenses.searchPlaceholder')}
                                className="pl-10"
                            />
                        </div>
                        <Select name="category" defaultValue={filters.category}>
                            <SelectTrigger className="w-full sm:w-[200px]">
                                <SelectValue placeholder={t('expenses.allCategories')} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">{t('expenses.allCategories')}</SelectItem>
                                {categories.map((category) => (
                                    <SelectItem
                                        key={category.value}
                                        value={category.value}
                                    >
                                        {category.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Button type="submit">{t('expenses.search')}</Button>
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <IconCalculator className="h-5 w-5" />
                        {t('expenses.expenseRecords')}
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    {expenseList.data.length === 0 ? (
                        <EmptyState
                            icon={IconReceipt}
                            title={t('expenses.noExpenses')}
                            description={t('expenses.noExpensesDescription')}
                            action={{
                                label: t('expenses.addExpense'),
                                onClick: () => setAddOpen(true),
                            }}
                            className="rounded-none border-0 shadow-none"
                        />
                    ) : (
                        <DataTable className="rounded-none border-0 shadow-none">
                            <DataTableHeader>
                                <DataTableRow>
                                    <DataTableHead>{t('expenses.titleColumn')}</DataTableHead>
                                    <DataTableHead>{t('expenses.categoryColumn')}</DataTableHead>
                                    <DataTableHead>{t('expenses.dateColumn')}</DataTableHead>
                                    <DataTableHead>{t('expenses.recordedByColumn')}</DataTableHead>
                                    <DataTableHead className="text-right">
                                        {t('expenses.amountColumn')}
                                    </DataTableHead>
                                    <DataTableHead className="text-right">
                                        {t('expenses.actionsColumn')}
                                    </DataTableHead>
                                </DataTableRow>
                            </DataTableHeader>
                            <DataTableBody>
                                {expenseList.data.map((expense) => (
                                    <DataTableRow key={expense.id}>
                                        <DataTableCell className="font-medium">
                                            {expense.title}
                                        </DataTableCell>
                                        <DataTableCell>
                                            <StatusBadge
                                                status={expense.category}
                                            />
                                        </DataTableCell>
                                        <DataTableCell>
                                            {new Date(
                                                expense.spent_at,
                                            ).toLocaleDateString()}
                                        </DataTableCell>
                                        <DataTableCell>
                                            {expense.user.name}
                                        </DataTableCell>
                                        <DataTableCell className="text-right font-semibold">
                                            {formatCurrency(
                                                Number(expense.amount),
                                            )}
                                        </DataTableCell>
                                        <DataTableCell className="text-right">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                onClick={() =>
                                                    handleDelete(expense.id)
                                                }
                                            >
                                                <IconTrash className="h-4 w-4" />
                                            </Button>
                                        </DataTableCell>
                                    </DataTableRow>
                                ))}
                            </DataTableBody>
                        </DataTable>
                    )}
                </CardContent>
            </Card>

            <div className="mt-6 flex items-center justify-between">
                <Button
                    variant="outline"
                    size="sm"
                    disabled={!expenseList.prev_page_url}
                    asChild
                >
                    <Link href={expenseList.prev_page_url ?? '#'}>
                        {t('expenses.previous')}
                    </Link>
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={!expenseList.next_page_url}
                    asChild
                >
                    <Link href={expenseList.next_page_url ?? '#'}>{t('expenses.next')}</Link>
                </Button>
            </div>

            <Dialog open={addOpen} onOpenChange={setAddOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <IconReceipt className="h-5 w-5" />
                            {t('expenses.addNewExpense')}
                        </DialogTitle>
                        <DialogDescription>
                            {t('expenses.addNewExpenseDescription')}
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        onSubmit={handleSubmit}
                        className="grid gap-4 py-2"
                    >
                        <div className="grid gap-1.5">
                            <Label htmlFor="expense-title">{t('expenses.titleLabel')} *</Label>
                            <Input
                                id="expense-title"
                                value={data.title}
                                onChange={(e) =>
                                    setData('title', e.target.value)
                                }
                                placeholder={t('expenses.titlePlaceholder')}
                            />
                            {errors.title && (
                                <p className="text-sm text-destructive">
                                    {errors.title}
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-1.5">
                                <Label htmlFor="expense-category">
                                    {t('expenses.categoryLabel')} *
                                </Label>
                                <Select
                                    value={data.category}
                                    onValueChange={(value) =>
                                        setData('category', value)
                                    }
                                >
                                    <SelectTrigger id="expense-category">
                                        <SelectValue placeholder={t('expenses.selectCategory')} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map((category) => (
                                            <SelectItem
                                                key={category.value}
                                                value={category.value}
                                            >
                                                {category.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.category && (
                                    <p className="text-sm text-destructive">
                                        {errors.category}
                                    </p>
                                )}
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="expense-amount">
                                    {t('expenses.amountLabel')} *
                                </Label>
                                <Input
                                    id="expense-amount"
                                    type="number"
                                    min={0.01}
                                    step={0.01}
                                    value={data.amount}
                                    onChange={(e) =>
                                        setData('amount', e.target.value)
                                    }
                                    placeholder={t('expenses.amountPlaceholder')}
                                />
                                {errors.amount && (
                                    <p className="text-sm text-destructive">
                                        {errors.amount}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="expense-date">{t('expenses.dateLabel')} *</Label>
                            <Input
                                id="expense-date"
                                type="date"
                                value={data.spent_at}
                                onChange={(e) =>
                                    setData('spent_at', e.target.value)
                                }
                            />
                            {errors.spent_at && (
                                <p className="text-sm text-destructive">
                                    {errors.spent_at}
                                </p>
                            )}
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="expense-description">
                                {t('expenses.descriptionLabel')}
                            </Label>
                            <Input
                                id="expense-description"
                                value={data.description}
                                onChange={(e) =>
                                    setData('description', e.target.value)
                                }
                                placeholder={t('expenses.descriptionPlaceholder')}
                            />
                            {errors.description && (
                                <p className="text-sm text-destructive">
                                    {errors.description}
                                </p>
                            )}
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setAddOpen(false)}
                            >
                                {t('expenses.cancel')}
                            </Button>
                            <Button type="submit" disabled={processing}>
                                <IconPlus className="mr-2 h-4 w-4" />
                                {t('expenses.saveExpense')}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
