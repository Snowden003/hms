import { Head, Link, router } from '@inertiajs/react';
import {
    IconPackage,
    IconPencil,
    IconPlus,
    IconSearch,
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatCurrency } from '@/lib/utils';
import {
    create as createInventoryRoute,
    destroy as destroyInventoryRoute,
    edit as editInventoryRoute,
    index as indexInventoryRoute,
} from '@/routes/inventory';
import {
    index as indexFamilyRoute,
} from '@/routes/medicine-families';

interface Medicine {
    id: number;
    name: string;
    code: string | null;
    family: { id: number; name: string } | null;
    type: string | null;
    unit: string;
    stock_quantity: number;
    reorder_level: number;
    purchase_price: number;
    sale_price: number;
}

interface TypeOption {
    value: string;
    label: string;
}

interface Props {
    medicines: {
        data: Medicine[];
        links: { url: string | null; label: string; active: boolean }[];
        next_page_url: string | null;
        prev_page_url: string | null;
    };
    filters: { search?: string; type?: string };
    types: TypeOption[];
}

export default function InventoryIndex({ medicines, filters, types }: Props) {
    function deleteMedicine(id: number) {
        if (!confirm('Are you sure you want to remove this medicine?')) {
            return;
        }

        router.delete(destroyInventoryRoute.url(id));
    }

    return (
        <>
            <Head title="Inventory" />

            <PageHeader
                title="Medicine Inventory"
                description="Manage medicines, families, types, purchase and sale prices."
                icon={IconPackage}
                breadcrumbs={[
                    { title: 'Inventory', href: indexInventoryRoute() },
                ]}
            >
                <div className="flex gap-2">
                    <Button variant="outline" asChild>
                        <Link href={indexFamilyRoute.url()}>
                            Manage Families
                        </Link>
                    </Button>
                    <Button asChild>
                        <Link href={createInventoryRoute.url()}>
                            <IconPlus className="mr-2 h-4 w-4" />
                            Add Medicine
                        </Link>
                    </Button>
                </div>
            </PageHeader>

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle>Search & Filter</CardTitle>
                    <CardDescription>
                        Find medicines by name, code, or family.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form
                        method="get"
                        action={indexInventoryRoute.url()}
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
                                    placeholder="Name, code or family..."
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="type">Type</Label>
                            <Select name="type" defaultValue={filters.type}>
                                <SelectTrigger className="w-full sm:w-[200px]">
                                    <SelectValue placeholder="All types" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All types
                                    </SelectItem>
                                    {types.map((type) => (
                                        <SelectItem
                                            key={type.value}
                                            value={type.value}
                                        >
                                            {type.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-end">
                            <Button type="submit">Filter</Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="p-0">
                    {medicines.data.length === 0 ? (
                        <EmptyState
                            icon={IconPackage}
                            title="No medicines found"
                            description="Add your first medicine to the inventory."
                            action={{
                                label: 'Add Medicine',
                                href: createInventoryRoute.url(),
                            }}
                            className="rounded-none border-0 shadow-none"
                        />
                    ) : (
                        <DataTable className="rounded-none border-0 shadow-none">
                            <DataTableHeader>
                                <DataTableRow>
                                    <DataTableHead>Name</DataTableHead>
                                    <DataTableHead>Code</DataTableHead>
                                    <DataTableHead>Family</DataTableHead>
                                    <DataTableHead>Type</DataTableHead>
                                    <DataTableHead>Stock</DataTableHead>
                                    <DataTableHead>Purchase</DataTableHead>
                                    <DataTableHead>Sale</DataTableHead>
                                    <DataTableHead className="text-right">
                                        Actions
                                    </DataTableHead>
                                </DataTableRow>
                            </DataTableHeader>
                            <DataTableBody>
                                {medicines.data.map((medicine) => {
                                    const isLow =
                                        medicine.stock_quantity <=
                                        medicine.reorder_level;

                                    return (
                                        <DataTableRow key={medicine.id}>
                                            <DataTableCell className="font-medium uppercase">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-300">
                                                        <IconPackage className="h-4 w-4" />
                                                    </div>
                                                    {medicine.name.toUpperCase()}
                                                </div>
                                            </DataTableCell>
                                            <DataTableCell>
                                                {medicine.code ?? (
                                                    <span className="text-muted-foreground">
                                                        —
                                                    </span>
                                                )}
                                            </DataTableCell>
                                            <DataTableCell className="uppercase">
                                                {medicine.family?.name.toUpperCase() ?? (
                                                    <span className="text-muted-foreground">
                                                        —
                                                    </span>
                                                )}
                                            </DataTableCell>
                                            <DataTableCell>
                                                {medicine.type ? (
                                                    <span className="inline-flex rounded-lg border border-border/60 bg-muted/50 px-2 py-0.5 text-xs font-medium">
                                                        {medicine.type}
                                                    </span>
                                                ) : (
                                                    <span className="text-muted-foreground">
                                                        —
                                                    </span>
                                                )}
                                            </DataTableCell>
                                            <DataTableCell>
                                                <span
                                                    className={`font-semibold ${isLow ? 'text-danger' : ''}`}
                                                >
                                                    {medicine.stock_quantity}
                                                </span>{' '}
                                                {medicine.unit}
                                                {isLow && (
                                                    <StatusBadge
                                                        status="low-stock"
                                                        className="ml-2"
                                                    />
                                                )}
                                            </DataTableCell>
                                            <DataTableCell>
                                                {formatCurrency(
                                                    medicine.purchase_price,
                                                )}
                                            </DataTableCell>
                                            <DataTableCell>
                                                {formatCurrency(
                                                    medicine.sale_price,
                                                )}
                                            </DataTableCell>
                                            <DataTableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        size="icon"
                                                        variant="outline"
                                                        className="h-8 w-8"
                                                        asChild
                                                    >
                                                        <Link
                                                            href={editInventoryRoute.url(
                                                                medicine.id,
                                                            )}
                                                        >
                                                            <IconPencil className="h-4 w-4" />
                                                        </Link>
                                                    </Button>
                                                    <Button
                                                        size="icon"
                                                        variant="destructive"
                                                        className="h-8 w-8"
                                                        onClick={() =>
                                                            deleteMedicine(
                                                                medicine.id,
                                                            )
                                                        }
                                                    >
                                                        <IconTrash className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </DataTableCell>
                                        </DataTableRow>
                                    );
                                })}
                            </DataTableBody>
                        </DataTable>
                    )}
                </CardContent>
            </Card>
        </>
    );
}
