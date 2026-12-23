import { Head, Link, router } from '@inertiajs/react';
import {
    IconPlus,
    IconSearch,
    IconShoppingCart,
    IconTrash,
} from '@tabler/icons-react';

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
    destroy as destroySaleRoute,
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
    function deleteSale(id: number) {
        if (!confirm('Are you sure you want to delete this sale? Stock will be restored.')) {
            return;
        }

        router.delete(destroySaleRoute.url(id));
    }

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

            <Card className="mb-6 glass rounded-2xl border-border p-6 shadow-sm transition-all hover:shadow-card-hover">
                <CardHeader className="border-0 p-0">
                    <CardTitle className="text-xl font-bold text-foreground px-4 py-3">
                        Search Sales
                    </CardTitle>
                    <CardDescription
                        className="text-muted-foreground text-sm px-4 py-2"
                    >
                        Find sales by number or customer name.
                    </CardDescription>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                    <form
                        method="get"
                        action={indexSaleRoute.url()}
                        className="grid gap-4"
                    >
                        <div>
                            <Label htmlFor="search" className="block text-sm font-medium text-foreground mb-2">
                                Search
                            </Label>
                            <div className="relative">
                                <IconSearch
                                    className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                                />
                                <Input
                                    id="search"
                                    name="search"
                                    defaultValue={filters.search}
                                    placeholder="Sale number or customer..."
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                                />
                            </div>
                        </div>
                        <Button type="submit" className="w-full rounded-lg bg-gradient-to-r from-primary to-primary-foreground py-2 px-4 text-sm font-medium transition-colors hover:opacity-90">
                            Filter
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <Card className="glass rounded-2xl border-border p-6 shadow-sm transition-all hover:shadow-card-hover">
                <CardContent className="px-4 pb-4">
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
                                    <DataTableHead className="text-right">
                                        Actions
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
                                        <DataTableCell className="text-right">
                                            <div className="flex justify-end">
                                                <Button
                                                    size="icon"
                                                    variant="destructive"
                                                    className="h-8 w-8"
                                                    onClick={() => deleteSale(sale.id)}
                                                >
                                                    <IconTrash className="h-4 w-4" />
                                                </Button>
                                            </div>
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
