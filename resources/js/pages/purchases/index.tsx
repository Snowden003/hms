import { Head, Link } from '@inertiajs/react';
import { IconPackage, IconPlus, IconSearch } from '@tabler/icons-react';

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
import { formatCurrency } from '@/lib/utils';
import {
    create as createPurchaseRoute,
    index as indexPurchaseRoute,
} from '@/routes/purchases';

interface Purchase {
    id: number;
    medicine: { name: string; unit: string };
    quantity: number;
    unit_price: number;
    total_price: number;
    supplier: string | null;
    purchased_at: string;
}

interface Props {
    purchases: {
        data: Purchase[];
        links: { url: string | null; label: string; active: boolean }[];
        next_page_url: string | null;
        prev_page_url: string | null;
    };
    filters: { search?: string };
}

export default function PurchasesIndex({
    purchases: purchaseList,
    filters,
}: Props) {
    return (
        <>
            <Head title="Medicine Purchases" />

            <PageHeader
                title="Medicine Purchases"
                description="Record stock purchases and update inventory quantities."
                icon={IconPackage}
                breadcrumbs={[
                    { title: 'Purchases', href: indexPurchaseRoute() },
                ]}
            >
                <Button asChild>
                    <Link href={createPurchaseRoute.url()}>
                        <IconPlus className="mr-2 h-4 w-4" />
                        Record Purchase
                    </Link>
                </Button>
            </PageHeader>

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle>Search Purchases</CardTitle>
                    <CardDescription>
                        Find purchases by medicine name or code.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form
                        method="get"
                        action={indexPurchaseRoute.url()}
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
                                    placeholder="Medicine name or code..."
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
                    {purchaseList.data.length === 0 ? (
                        <EmptyState
                            icon={IconPackage}
                            title="No purchases found"
                            description="Record your first medicine purchase to update stock."
                            action={{
                                label: 'Record Purchase',
                                href: createPurchaseRoute.url(),
                            }}
                            className="rounded-none border-0 shadow-none"
                        />
                    ) : (
                        <DataTable className="rounded-none border-0 shadow-none">
                            <DataTableHeader>
                                <DataTableRow>
                                    <DataTableHead>Medicine</DataTableHead>
                                    <DataTableHead>Supplier</DataTableHead>
                                    <DataTableHead>Quantity</DataTableHead>
                                    <DataTableHead>Unit Price</DataTableHead>
                                    <DataTableHead className="text-right">
                                        Total
                                    </DataTableHead>
                                </DataTableRow>
                            </DataTableHeader>
                            <DataTableBody>
                                {purchaseList.data.map((purchase) => (
                                    <DataTableRow key={purchase.id}>
                                        <DataTableCell className="font-medium uppercase">
                                            {purchase.medicine.name.toUpperCase()}
                                        </DataTableCell>
                                        <DataTableCell>
                                            {purchase.supplier ?? (
                                                <span className="text-muted-foreground">
                                                    —
                                                </span>
                                            )}
                                        </DataTableCell>
                                        <DataTableCell>
                                            {purchase.quantity}{' '}
                                            {purchase.medicine.unit}
                                        </DataTableCell>
                                        <DataTableCell>
                                            {formatCurrency(
                                                purchase.unit_price,
                                            )}
                                        </DataTableCell>
                                        <DataTableCell className="text-right">
                                            {formatCurrency(
                                                purchase.total_price,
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
                    disabled={!purchaseList.prev_page_url}
                    asChild
                >
                    <Link href={purchaseList.prev_page_url ?? '#'}>
                        Previous
                    </Link>
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={!purchaseList.next_page_url}
                    asChild
                >
                    <Link href={purchaseList.next_page_url ?? '#'}>Next</Link>
                </Button>
            </div>
        </>
    );
}
