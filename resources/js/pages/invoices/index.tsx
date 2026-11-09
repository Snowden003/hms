import { Head, Link, router } from '@inertiajs/react';
import { IconFileInvoice, IconPlus, IconSearch } from '@tabler/icons-react';
import { useCallback, useEffect, useState } from 'react';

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
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { StatusBadge } from '@/components/ui/status-badge';
import { useI18n } from '@/i18n';
import { formatCurrency } from '@/lib/utils';
import { index as invoicesRoute } from '@/routes/invoices';

interface Invoice {
    id: number;
    invoice_number: string;
    total_amount: string;
    paid_amount: string;
    status: string;
    patient: { full_name: string };
}

interface Props {
    invoices: {
        data: Invoice[];
        next_page_url: string | null;
        prev_page_url: string | null;
    };
    filters: { search?: string; status?: string };
}

function rowColorClass(status: string): string {
    switch (status) {
        case 'paid':
            return 'bg-emerald-50/60 hover:bg-emerald-100/70 dark:bg-emerald-950/20 dark:hover:bg-emerald-900/30';
        case 'partial':
            return 'bg-sky-50/60 hover:bg-sky-100/70 dark:bg-sky-950/20 dark:hover:bg-sky-900/30';
        case 'pending':
            return 'bg-amber-50/60 hover:bg-amber-100/70 dark:bg-amber-950/20 dark:hover:bg-amber-900/30';
        case 'cancelled':
            return 'bg-rose-50/60 hover:bg-rose-100/70 dark:bg-rose-950/20 dark:hover:bg-rose-900/30';
        default:
            return 'hover:bg-muted/40';
    }
}

export default function InvoicesIndex({
    invoices: invoiceList,
    filters,
}: Props) {
    const { t } = useI18n();
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? 'all');

    const handleSearch = useCallback(() => {
        const params: Record<string, string> = {};

        if (search.trim()) {
            params.search = search.trim();
        }

        if (status !== 'all') {
            params.status = status;
        }

        router.get(invoicesRoute.url(), params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }, [search, status]);

    useEffect(() => {
        const timeout = setTimeout(handleSearch, 300);

        return () => clearTimeout(timeout);
    }, [handleSearch]);

    return (
        <>
            <Head title={t('invoices.title')} />

            <PageHeader
                title={t('invoices.title')}
                description={t('invoices.description')}
                icon={IconFileInvoice}
                breadcrumbs={[{ title: t('invoices.title'), href: invoicesRoute() }]}
            >
                <Button asChild>
                    <Link href="/invoices/create">
                        <IconPlus className="me-2 h-4 w-4" />
                        {t('invoices.newInvoice')}
                    </Link>
                </Button>
            </PageHeader>

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <IconSearch className="h-5 w-5" />
                        {t('invoices.searchInvoices')}
                    </CardTitle>
                    <CardDescription>
                        {t('invoices.searchDescription')}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative flex-1">
                            <IconSearch className="absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder={t('invoices.searchPlaceholder')}
                                className="ps-10"
                            />
                        </div>
                        <Select value={status} onValueChange={setStatus}>
                            <SelectTrigger className="w-full sm:w-48">
                                <SelectValue placeholder={t('invoices.allStatuses')} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">{t('invoices.allStatuses')}</SelectItem>
                                <SelectItem value="pending">{t('invoices.pending')}</SelectItem>
                                <SelectItem value="paid">{t('invoices.paid')}</SelectItem>
                                <SelectItem value="partial">{t('invoices.partial')}</SelectItem>
                                <SelectItem value="cancelled">{t('invoices.cancelled')}</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="p-0">
                    {invoiceList.data.length === 0 ? (
                        <EmptyState
                            icon={IconFileInvoice}
                            title={t('invoices.noInvoices')}
                            description={t('invoices.noInvoicesDescription')}
                            action={{
                                label: t('invoices.newInvoice'),
                                href: '/invoices/create',
                            }}
                            className="rounded-none border-0 shadow-none"
                        />
                    ) : (
                        <DataTable className="rounded-none border-0 shadow-none">
                            <DataTableHeader>
                                <DataTableRow>
                                    <DataTableHead>{t('invoices.invoice')}</DataTableHead>
                                    <DataTableHead>{t('invoices.patient')}</DataTableHead>
                                    <DataTableHead>{t('invoices.total')}</DataTableHead>
                                    <DataTableHead>{t('invoices.paidLabel')}</DataTableHead>
                                    <DataTableHead>{t('invoices.status')}</DataTableHead>
                                    <DataTableHead className="text-end">
                                        {t('invoices.actions')}
                                    </DataTableHead>
                                </DataTableRow>
                            </DataTableHeader>
                            <DataTableBody>
                                {invoiceList.data.map((invoice) => (
                                    <DataTableRow
                                        key={invoice.id}
                                        className={rowColorClass(invoice.status)}
                                    >
                                        <DataTableCell className="font-medium">
                                            {invoice.invoice_number}
                                        </DataTableCell>
                                        <DataTableCell>
                                            {invoice.patient.full_name}
                                        </DataTableCell>
                                        <DataTableCell>
                                            {formatCurrency(
                                                invoice.total_amount,
                                            )}
                                        </DataTableCell>
                                        <DataTableCell>
                                            {formatCurrency(
                                                invoice.paid_amount,
                                            )}
                                        </DataTableCell>
                                        <DataTableCell>
                                            <StatusBadge
                                                status={invoice.status}
                                            />
                                        </DataTableCell>
                                        <DataTableCell className="text-end">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                asChild
                                                className="text-primary hover:bg-primary/5 hover:text-primary"
                                            >
                                                <Link
                                                    href={`/invoices/${invoice.id}`}
                                                >
                                                    {t('invoices.view')}
                                                </Link>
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
                    disabled={!invoiceList.prev_page_url}
                    asChild
                >
                    <Link href={invoiceList.prev_page_url ?? '#'}>
                        {t('invoices.previous')}
                    </Link>
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={!invoiceList.next_page_url}
                    asChild
                >
                    <Link href={invoiceList.next_page_url ?? '#'}>{t('invoices.next')}</Link>
                </Button>
            </div>
        </>
    );
}
