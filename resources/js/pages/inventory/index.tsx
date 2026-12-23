import { Head, Link, router } from '@inertiajs/react';
import {
    IconAlertTriangle,
    IconCalendarEvent,
    IconCoin,
    IconPackage,
    IconPencil,
    IconPlus,
    IconSearch,
    IconTrash,
    IconTrendingUp,
} from '@tabler/icons-react';
import { useCallback, useEffect, useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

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
import { StatCard } from '@/components/ui/stat-card';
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
    page_number: string | null;
    manufacturing_date: string | null;
    expiration_date: string | null;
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
    stats: {
        total_items: number;
        low_stock_count: number;
        expiring_soon: number;
        total_value: number;
    };
    chartData: {
        stockByFamily: { name: string; stock: number }[];
        recentAdditions: { date: string; count: number }[];
    };
    filters: { search?: string; type?: string };
    types: TypeOption[];
}

const COLORS = ['#2EA8DF', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function InventoryIndex({ medicines, stats, chartData, filters, types }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [type, setType] = useState(filters.type ?? 'all');

    const handleSearch = useCallback(() => {
        const params: Record<string, string> = {};

        if (search.trim()) {
            params.search = search.trim();
        }

        if (type && type !== 'all') {
            params.type = type;
        }

        router.get(indexInventoryRoute.url(), params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }, [search, type]);

    useEffect(() => {
        const timeout = setTimeout(handleSearch, 300);

        return () => clearTimeout(timeout);
    }, [handleSearch]);

    function deleteMedicine(id: number) {
        if (!confirm('Are you sure you want to remove this medicine?')) {
            return;
        }

        router.delete(destroyInventoryRoute.url(id));
    }

    return (
        <div className="space-y-6 p-4 sm:p-6 lg:p-8">
            <Head title="Inventory" />

            <PageHeader
                title="Medicine Inventory"
                description="Manage medicines, families, types, purchase and sale prices."
                icon={IconPackage}
                breadcrumbs={[
                    { title: 'Inventory', href: indexInventoryRoute() },
                ]}
            >
                <div className="flex flex-wrap gap-2">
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Total Medicines"
                    value={stats.total_items}
                    icon={IconPackage}
                    variant="primary"
                />
                <StatCard
                    title="Low Stock Alert"
                    value={stats.low_stock_count}
                    icon={IconAlertTriangle}
                    variant={stats.low_stock_count > 0 ? 'danger' : 'default'}
                    description={stats.low_stock_count > 0 ? 'Items need reorder' : 'All stocks healthy'}
                />
                <StatCard
                    title="Expiring Soon"
                    value={stats.expiring_soon}
                    icon={IconCalendarEvent}
                    variant={stats.expiring_soon > 0 ? 'warning' : 'default'}
                    description="Next 30 days"
                />
                <StatCard
                    title="Inventory Value"
                    value={formatCurrency(stats.total_value)}
                    icon={IconCoin}
                    variant="success"
                />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card className="rounded-2xl border-border/60 shadow-card">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base font-semibold">
                            Stock by Family
                        </CardTitle>
                        <CardDescription className="text-xs">
                            Distribution of stock across top 5 families
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex h-[300px] items-center justify-center pt-2">
                        {chartData.stockByFamily.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chartData.stockByFamily}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="stock"
                                    >
                                        {chartData.stockByFamily.map((_, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex flex-col items-center justify-center text-muted-foreground">
                                <IconTrendingUp className="mb-2 h-8 w-8 opacity-20" />
                                <p className="text-xs">No data available</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card className="rounded-2xl border-border/60 shadow-card">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base font-semibold">
                            Recent Additions
                        </CardTitle>
                        <CardDescription className="text-xs">
                            New medicines added in the last 7 days
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px] pt-2">
                        {chartData.recentAdditions.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData.recentAdditions}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                                    <XAxis dataKey="date" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                                    <Tooltip
                                        cursor={{ fill: 'transparent' }}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                    />
                                    <Bar dataKey="count" fill="#2EA8DF" radius={[4, 4, 0, 0]} barSize={30} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex h-full flex-col items-center justify-center text-muted-foreground">
                                <IconTrendingUp className="mb-2 h-8 w-8 opacity-20" />
                                <p className="text-xs">No recent additions</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle>Search & Filter</CardTitle>
                    <CardDescription>
                        Find medicines by name, code, or family.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="grid flex-1 gap-2">
                            <Label htmlFor="search">Search</Label>
                            <div className="relative">
                                <IconSearch className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    id="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Name, code or family..."
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="type">Type</Label>
                            <Select value={type} onValueChange={setType}>
                                <SelectTrigger className="w-full sm:w-[200px]">
                                    <SelectValue placeholder="All types" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All types
                                    </SelectItem>
                                    {types.map((typeOption) => (
                                        <SelectItem
                                            key={typeOption.value}
                                            value={typeOption.value}
                                        >
                                            {typeOption.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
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
                                    <DataTableHead>Code / Page</DataTableHead>
                                    <DataTableHead>Family</DataTableHead>
                                    <DataTableHead>Type</DataTableHead>
                                    <DataTableHead>Stock</DataTableHead>
                                    <DataTableHead>Expiration</DataTableHead>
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

                                    let isExpired = false;
                                    let isExpiringSoon = false;
                                    let diffDays = 0;

                                    if (medicine.expiration_date) {
                                        const today = new Date();
                                        today.setHours(0, 0, 0, 0);
                                        const expDate = new Date(medicine.expiration_date);
                                        expDate.setHours(0, 0, 0, 0);
                                        diffDays = Math.round((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                                        isExpired = expDate < today;
                                        isExpiringSoon = !isExpired && diffDays <= 30;
                                    }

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
                                                <div className="flex flex-col">
                                                    <span>{medicine.code ?? '—'}</span>
                                                    {medicine.page_number && (
                                                        <span className="text-xs text-muted-foreground">
                                                            Page: {medicine.page_number}
                                                        </span>
                                                    )}
                                                </div>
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
                                                {medicine.expiration_date ? (
                                                    <div className="flex flex-col">
                                                        <span className="text-xs">
                                                            {medicine.expiration_date.split('T')[0]}
                                                        </span>
                                                        {isExpired && (
                                                            <span className="text-[10px] font-semibold text-destructive">
                                                                Expired ({Math.abs(diffDays)}d ago)
                                                            </span>
                                                        )}
                                                        {isExpiringSoon && (
                                                            <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                                                                Expires in {diffDays}d
                                                            </span>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-muted-foreground">—</span>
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
        </div>
    );
}
