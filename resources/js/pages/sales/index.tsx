import { Head, Link } from '@inertiajs/react';
import { IconPlus, IconSearch, IconShoppingCart } from '@tabler/icons-react';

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
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/ui/page-header';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatCurrency } from '@/lib/utils';
import {
    create as createSaleRoute,
    index as indexSaleRoute,
} from '@/routes/over-the-counter-sales';

interface SaleItem {
    medicine: { name: string };
    quantity: number;
    total_price: number;
}

interface Sale {
    id: number;
    sale_number: string;
    customer_name: string;
    total_amount: number;
    status: string;
    items: SaleItem[];
}

interface Props {
    sales: {
        data: Sale[];
        links: { url: string | null; label: string; active: boolean }[];
        next_page_url: string | null;
        prev_page_url: string | null;
    };
    filters: { search?: string };
}

export default function SalesIndex({ sales: saleList, filters }: Props) {
    return (
        <>
            <Head title="Medicine Sales" />

            <PageHeader
                title="Medicine Sales"
                description="Sell medicine over the counter or record external prescriptions."
                icon={IconShoppingCart}
                breadcrumbs={[{ title: 'Sales', href: indexSaleRoute() }]}
            >
                <Button asChild>
                    <Link href={createSaleRoute.url()}>
                        <IconPlus className="mr-2 h-4 w-4" />
                        New Sale
                    </Link>
                </Button>
            </PageHeader>

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle>Search Sales</CardTitle>
                    <CardDescription>
                        Find sales by number or customer name.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form
                        method="get"
                        action={indexSaleRoute.url()}
                        className="flex flex-col gap-3 sm:flex-row"
                    >
                        <div className="grid flex-1 gap-2">
                            <Label htmlFor="search">Search</Label>
                            <div className="relative">
                                <IconSearch className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    id="search"
                                    name="search"
                                    defaultValue={filters.search}
                                    placeholder="Sale number or customer..."
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <div className="flex items-end">
                            <Button type="submit">Filter</Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="p-0">
                    {saleList.data.length === 0 ? (
                        <EmptyState
                            icon={IconShoppingCart}
                            title="No sales yet"
                            description="Create your first over-the-counter sale or external prescription sale."
                            action={{
                                label: 'New Sale',
                                href: createSaleRoute.url(),
                            }}
                            className="rounded-none border-0 shadow-none"
                        />
                    ) : (
                        <DataTable className="rounded-none border-0 shadow-none">
                            <DataTableHeader>
                                <DataTableRow>
                                    <DataTableHead>Sale #</DataTableHead>
                                    <DataTableHead>Customer</DataTableHead>
                                    <DataTableHead>Items</DataTableHead>
                                    <DataTableHead>Status</DataTableHead>
                                    <DataTableHead className="text-right">
                                        Total
                                    </DataTableHead>
                                </DataTableRow>
                            </DataTableHeader>
                            <DataTableBody>
                                {saleList.data.map((sale) => (
                                    <DataTableRow key={sale.id}>
                                        <DataTableCell className="font-medium">
                                            {sale.sale_number}
                                        </DataTableCell>
                                        <DataTableCell>
                                            {sale.customer_name}
                                        </DataTableCell>
                                        <DataTableCell className="max-w-xs truncate">
                                            {sale.items
                                                .map(
                                                    (item) =>
                                                        `${item.medicine.name.toUpperCase()} (${item.quantity})`,
                                                )
                                                .join(', ')}
                                        </DataTableCell>
                                        <DataTableCell>
                                            <StatusBadge status={sale.status} />
                                        </DataTableCell>
                                        <DataTableCell className="text-right">
                                            {formatCurrency(sale.total_amount)}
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
                    disabled={!saleList.prev_page_url}
                    asChild
                >
                    <Link href={saleList.prev_page_url ?? '#'}>Previous</Link>
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={!saleList.next_page_url}
                    asChild
                >
                    <Link href={saleList.next_page_url ?? '#'}>Next</Link>
                </Button>
            </div>
        </>
    );
}
