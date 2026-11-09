import { Head, Link, router } from '@inertiajs/react';
import {
    IconAlertCircle,
    IconBuildingStore,
    IconCheck,
    IconCoin,
    IconCreditCard,
    IconEdit,
    IconEye,
    IconFileInvoice,
    IconMail,
    IconPhone,
    IconPlus,
    IconSearch,
    IconTruck,
    IconUsers,
    IconWallet,
} from '@tabler/icons-react';
import { useState } from 'react';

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
import { StatCard } from '@/components/ui/stat-card';
import { useI18n } from '@/i18n';
import { cn, formatCurrency } from '@/lib/utils';
import {
    create as createSupplierRoute,
    edit as editSupplierRoute,
    index as indexSupplierRoute,
    show as showSupplierRoute,
} from '@/routes/suppliers';

interface SupplierItem {
    id: number;
    name: string;
    company_name: string | null;
    contact_person: string | null;
    email: string | null;
    phone: string | null;
    payment_terms: string | null;
    is_active: boolean;
    purchases_count: number;
    total_purchased: number | string | null;
    total_paid: number | string | null;
}

interface SupplierIndexProps {
    suppliers: {
        data: SupplierItem[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        next_page_url: string | null;
        prev_page_url: string | null;
    };
    filters: {
        search?: string | null;
        status?: string | null;
    };
    metrics: {
        total_suppliers: number;
        active_suppliers: number;
        total_purchased: number;
        total_paid: number;
        total_outstanding: number;
    };
}

export default function SuppliersIndex({
    suppliers,
    filters,
    metrics,
}: SupplierIndexProps) {
    const { t } = useI18n();
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? 'active');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            indexSupplierRoute.url(),
            { search: search || undefined, status },
            { preserveState: true },
        );
    };

    const handleStatusFilter = (newStatus: string) => {
        setStatus(newStatus);
        router.get(
            indexSupplierRoute.url(),
            { search: search || undefined, status: newStatus },
            { preserveState: true },
        );
    };

    return (
        <>
            <Head title={t('suppliers.title')} />

            <div className="space-y-6 p-6 lg:p-8">
                <PageHeader
                    title={t('suppliers.title')}
                    description={t('suppliers.description')}
                    icon={IconTruck}
                    breadcrumbs={[
                        { title: t('nav.suppliers'), href: indexSupplierRoute() },
                    ]}
                >
                    <Button asChild>
                        <Link href={createSupplierRoute.url()}>
                            <IconPlus className="mr-2 h-4 w-4" />
                            {t('suppliers.registerSupplier')}
                        </Link>
                    </Button>
                </PageHeader>

                {/* KPI Metrics */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        title={t('suppliers.totalSuppliers')}
                        value={metrics.total_suppliers}
                        description={`${metrics.active_suppliers} active`}
                        icon={IconBuildingStore}
                        variant="default"
                    />
                    <StatCard
                        title={t('suppliers.totalPurchased')}
                        value={formatCurrency(metrics.total_purchased)}
                        description="All-time purchase invoices"
                        icon={IconFileInvoice}
                        variant="info"
                    />
                    <StatCard
                        title={t('suppliers.totalPaid')}
                        value={formatCurrency(metrics.total_paid)}
                        description="All-time payments settled"
                        icon={IconWallet}
                        variant="success"
                    />
                    <StatCard
                        title={t('suppliers.outstandingPayables')}
                        value={formatCurrency(metrics.total_outstanding)}
                        description="Pending supplier liabilities"
                        icon={IconCoin}
                        variant={metrics.total_outstanding > 0 ? 'warning' : 'default'}
                    />
                </div>

                {/* Search & Filter */}
                <Card className="rounded-2xl border-border/60 shadow-card">
                    <CardContent className="p-4 sm:p-5">
                        <form
                            onSubmit={handleSearch}
                            className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                            <div className="relative flex-1">
                                <IconSearch className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder={t('suppliers.searchPlaceholder')}
                                    className="pl-9 text-xs"
                                />
                            </div>

                            <div className="flex items-center gap-2">
                                <div className="flex rounded-lg border border-border/70 bg-muted/40 p-0.5">
                                    {(['active', 'inactive', 'all'] as const).map((s) => (
                                        <button
                                            key={s}
                                            type="button"
                                            onClick={() => handleStatusFilter(s)}
                                            className={cn(
                                                'rounded-md px-3 py-1 text-xs font-medium transition-all',
                                                status === s
                                                    ? 'bg-background text-foreground shadow-xs'
                                                    : 'text-muted-foreground hover:text-foreground',
                                            )}
                                        >
                                            {s === 'active'
                                                ? t('suppliers.active')
                                                : s === 'inactive'
                                                  ? t('suppliers.inactive')
                                                  : t('suppliers.allStatuses')}
                                        </button>
                                    ))}
                                </div>

                                <Button type="submit" size="sm" variant="secondary" className="text-xs">
                                    {t('common.submit')}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Suppliers Table */}
                <Card className="rounded-2xl border-border/60 shadow-card">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base font-semibold">
                            {t('suppliers.title')}
                        </CardTitle>
                        <CardDescription className="text-xs">
                            {suppliers.data.length} registered pharmaceutical vendors
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {suppliers.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <DataTable>
                                    <DataTableHeader>
                                        <DataTableRow>
                                            <DataTableHead>{t('suppliers.vendorName')}</DataTableHead>
                                            <DataTableHead>{t('suppliers.contactPerson')}</DataTableHead>
                                            <DataTableHead>{t('suppliers.paymentTerms')}</DataTableHead>
                                            <DataTableHead>{t('suppliers.purchasesCount')}</DataTableHead>
                                            <DataTableHead>{t('suppliers.totalPurchased')}</DataTableHead>
                                            <DataTableHead>{t('suppliers.totalPaid')}</DataTableHead>
                                            <DataTableHead>{t('suppliers.balanceDue')}</DataTableHead>
                                            <DataTableHead>{t('suppliers.status')}</DataTableHead>
                                            <DataTableHead className="text-right">{t('suppliers.actions')}</DataTableHead>
                                        </DataTableRow>
                                    </DataTableHeader>
                                    <DataTableBody>
                                        {suppliers.data.map((supplier) => {
                                            const purchased = Number(supplier.total_purchased) || 0;
                                            const paid = Number(supplier.total_paid) || 0;
                                            const balance = Math.max(0, purchased - paid);

                                            return (
                                                <DataTableRow key={supplier.id} className="hover:bg-muted/30">
                                                    <DataTableCell>
                                                        <div>
                                                            <Link
                                                                href={showSupplierRoute({ supplier: supplier.id }).url}
                                                                className="font-semibold text-foreground hover:text-brand-600 transition-colors"
                                                            >
                                                                {supplier.name}
                                                            </Link>
                                                            {supplier.company_name && (
                                                                <p className="text-[11px] text-muted-foreground">
                                                                    {supplier.company_name}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </DataTableCell>
                                                    <DataTableCell>
                                                        <div className="text-xs">
                                                            <p className="text-foreground">
                                                                {supplier.contact_person ?? '—'}
                                                            </p>
                                                            {supplier.phone && (
                                                                <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                                                    <IconPhone className="h-3 w-3" />
                                                                    {supplier.phone}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </DataTableCell>
                                                    <DataTableCell>
                                                        <Badge variant="outline" className="text-[11px]">
                                                            {supplier.payment_terms ?? 'Immediate'}
                                                        </Badge>
                                                    </DataTableCell>
                                                    <DataTableCell className="text-xs font-medium">
                                                        {supplier.purchases_count}
                                                    </DataTableCell>
                                                    <DataTableCell className="text-xs font-semibold text-foreground">
                                                        {formatCurrency(purchased)}
                                                    </DataTableCell>
                                                    <DataTableCell className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                                        {formatCurrency(paid)}
                                                    </DataTableCell>
                                                    <DataTableCell>
                                                        <Badge
                                                            variant={balance > 0 ? 'destructive' : 'secondary'}
                                                            className={cn(
                                                                'text-xs font-bold',
                                                                balance === 0 && 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
                                                            )}
                                                        >
                                                            {formatCurrency(balance)}
                                                        </Badge>
                                                    </DataTableCell>
                                                    <DataTableCell>
                                                        <Badge
                                                            variant={supplier.is_active ? 'default' : 'secondary'}
                                                            className="text-[10px]"
                                                        >
                                                            {supplier.is_active ? t('suppliers.active') : t('suppliers.inactive')}
                                                        </Badge>
                                                    </DataTableCell>
                                                    <DataTableCell className="text-right">
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                asChild
                                                                className="h-7 px-2.5 text-xs"
                                                            >
                                                                <Link href={showSupplierRoute({ supplier: supplier.id }).url}>
                                                                    <IconEye className="mr-1 h-3.5 w-3.5" />
                                                                    {t('suppliers.viewLedger')}
                                                                </Link>
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                asChild
                                                                className="h-7 px-2 text-xs"
                                                            >
                                                                <Link href={editSupplierRoute({ supplier: supplier.id }).url}>
                                                                    <IconEdit className="h-3.5 w-3.5 text-muted-foreground" />
                                                                </Link>
                                                            </Button>
                                                        </div>
                                                    </DataTableCell>
                                                </DataTableRow>
                                            );
                                        })}
                                    </DataTableBody>
                                </DataTable>
                            </div>
                        ) : (
                            <EmptyState
                                icon={IconTruck}
                                title={t('suppliers.noSuppliers')}
                                description={t('suppliers.noSuppliersDescription')}
                                action={
                                    <Button asChild size="sm">
                                        <Link href={createSupplierRoute.url()}>
                                            <IconPlus className="mr-1.5 h-4 w-4" />
                                            {t('suppliers.registerSupplier')}
                                        </Link>
                                    </Button>
                                }
                            />
                        )}
                    </CardContent>
                </Card>

                {/* Pagination */}
                {suppliers.links && suppliers.links.length > 3 && (
                    <div className="flex justify-center gap-1.5 pt-2">
                        {suppliers.links.map((link, idx) => (
                            <Button
                                key={idx}
                                variant={link.active ? 'default' : 'outline'}
                                size="sm"
                                disabled={!link.url}
                                asChild={!!link.url}
                                className="h-8 px-3 text-xs"
                            >
                                {link.url ? (
                                    <Link
                                        href={link.url}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ) : (
                                    <span dangerouslySetInnerHTML={{ __html: link.label }} />
                                )}
                            </Button>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
