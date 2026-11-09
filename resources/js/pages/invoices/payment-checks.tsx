import { Form, Head, Link, router } from '@inertiajs/react';
import {
    IconClipboardCheck,
    IconCoin,
    IconFileInvoice,
    IconSearch,
    IconWallet,
} from '@tabler/icons-react';
import { useCallback, useEffect, useState } from 'react';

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
import { check as checkInvoiceRoute, index as invoicesRoute } from '@/routes/invoices';

interface CheckedByUser {
    id: number;
    name: string;
}

interface Invoice {
    id: number;
    invoice_number: string;
    total_amount: string;
    paid_amount: string;
    status: string;
    checked_at: string | null;
    patient: { full_name: string };
    visit: { id: number } | null;
    checked_by: CheckedByUser | null;
}

interface Props {
    invoices: {
        data: Invoice[];
        next_page_url: string | null;
        prev_page_url: string | null;
    };
    filters: { search?: string; status?: string };
}

function isPaid(invoice: Invoice): boolean {
    return invoice.status === 'paid' || invoice.status === 'partial';
}

function isUnpaid(invoice: Invoice): boolean {
    return invoice.status !== 'paid' && invoice.status !== 'partial';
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

export default function PaymentChecks({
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

        router.get('/invoices/payment-checks', params, {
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
            <Head title={t('paymentChecks.title')} />

            <PageHeader
                title={t('paymentChecks.title')}
                description={t('paymentChecks.description')}
                icon={IconWallet}
                breadcrumbs={[
                    { title: t('nav.invoices'), href: invoicesRoute() },
                    {
                        title: t('paymentChecks.title'),
                        href: '/invoices/payment-checks',
                    },
                ]}
            />

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <IconSearch className="h-5 w-5" />
                        {t('paymentChecks.filter')}
                    </CardTitle>
                    <CardDescription>
                        {t('paymentChecks.description')}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative flex-1">
                            <IconSearch className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder={t('paymentChecks.searchPlaceholder')}
                                className="pl-10"
                            />
                        </div>
                        <Select value={status} onValueChange={setStatus}>
                            <SelectTrigger className="w-full sm:w-48">
                                <SelectValue placeholder={t('paymentChecks.allStatuses')} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">{t('paymentChecks.allStatuses')}</SelectItem>
                                <SelectItem value="pending">{t('statuses.pending')}</SelectItem>
                                <SelectItem value="paid">{t('statuses.paid')}</SelectItem>
                                <SelectItem value="partial">{t('statuses.partial')}</SelectItem>
                                <SelectItem value="cancelled">{t('statuses.cancelled')}</SelectItem>
                                <SelectItem value="checked">{t('paymentChecks.checked')}</SelectItem>
                                <SelectItem value="unchecked">{t('paymentChecks.uncheck')}</SelectItem>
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
                            title={t('paymentChecks.noRecords')}
                            description={t('paymentChecks.noRecords')}
                            className="rounded-none border-0 shadow-none"
                        />
                    ) : (
                        <DataTable className="rounded-none border-0 shadow-none">
                            <DataTableHeader>
                                <DataTableRow>
                                    <DataTableHead>{t('paymentChecks.invoiceNumber')}</DataTableHead>
                                    <DataTableHead>{t('paymentChecks.patient')}</DataTableHead>
                                    <DataTableHead>{t('paymentChecks.total')}</DataTableHead>
                                    <DataTableHead>{t('paymentChecks.paid')}</DataTableHead>
                                    <DataTableHead>{t('paymentChecks.status')}</DataTableHead>
                                    <DataTableHead>{t('paymentChecks.auditedBy')}</DataTableHead>
                                    <DataTableHead className="text-right">
                                        {t('patients.actions')}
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
                                            <div className="flex items-center gap-2">
                                                <StatusBadge
                                                    status={invoice.status}
                                                />
                                                {isUnpaid(invoice) && (
                                                    <Badge variant="destructive">
                                                        {t('paymentChecks.unpaid')}
                                                    </Badge>
                                                )}
                                            </div>
                                        </DataTableCell>
                                        <DataTableCell>
                                            {invoice.checked_by?.name ?? '-'}
                                        </DataTableCell>
                                        <DataTableCell className="text-right">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                asChild
                                                className="text-primary hover:bg-primary/5 hover:text-primary"
                                            >
                                                <Link
                                                    href={`/invoices/${invoice.id}`}
                                                >
                                                    {t('patients.view')}
                                                </Link>
                                            </Button>
                                            {isPaid(invoice) &&
                                                invoice.checked_at === null && (
                                                    <Form
                                                        action={checkInvoiceRoute.url(
                                                             invoice.id,
                                                        )}
                                                        method="post"
                                                        className="inline"
                                                    >
                                                        <Button
                                                            type="submit"
                                                            variant="outline"
                                                            size="sm"
                                                        >
                                                            <IconClipboardCheck className="mr-1.5 h-4 w-4" />
                                                            {t('paymentChecks.markChecked')}
                                                        </Button>
                                                    </Form>
                                                )}
                                            {isPaid(invoice) &&
                                                invoice.checked_at !== null && (
                                                    <Badge
                                                        variant="outline"
                                                        className="ml-2"
                                                    >
                                                        <IconClipboardCheck className="mr-1 h-3 w-3" />
                                                        {t('paymentChecks.checked')}
                                                    </Badge>
                                                )}
                                            {isUnpaid(invoice) && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={`/invoices/${invoice.id}`}
                                                    >
                                                        <IconCoin className="mr-1.5 h-4 w-4" />
                                                        {t('patients.show.invoiceStatus.paid')}
                                                    </Link>
                                                </Button>
                                            )}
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
                        {t('patients.previous')}
                    </Link>
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={!invoiceList.next_page_url}
                    asChild
                >
                    <Link href={invoiceList.next_page_url ?? '#'}>{t('patients.next')}</Link>
                </Button>
            </div>
        </>
    );
}
