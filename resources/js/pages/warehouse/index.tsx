import { Head, Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    Package,
    Search,
    TrendingUp,
    Warehouse,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

import { GradientStatCard } from '@/components/gradient-stat-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { formatCurrency } from '@/lib/utils';
import { index as inventoryIndexRoute } from '@/routes/inventory';
import { index as warehouseIndexRoute } from '@/routes/warehouse';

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

interface Summary {
    total_medicines: number;
    total_units: number;
    total_purchase_value: number;
    total_sale_value: number;
    total_profit: number;
    low_stock_count: number;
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
    summary: Summary;
}

export default function WarehouseIndex({
    medicines,
    filters,
    types,
    summary,
}: Props) {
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

        router.get(warehouseIndexRoute.url(), params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }, [search, type]);

    useEffect(() => {
        const timeout = setTimeout(handleSearch, 300);

        return () => clearTimeout(timeout);
    }, [handleSearch]);

    return (
        <>
            <Head title="Warehouse" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Warehouse
                        </h1>
                        <p className="text-muted-foreground">
                            Stock overview, valuation and warehouse analytics.
                        </p>
                    </div>
                    <Button size="sm" asChild>
                        <Link href={inventoryIndexRoute.url()}>
                            <Package className="mr-2 h-4 w-4" />
                            Manage Inventory
                        </Link>
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <GradientStatCard
                        title="Total Medicines"
                        value={String(summary.total_medicines)}
                        trend="Unique items"
                        icon={Package}
                        from="from-emerald-500"
                        to="to-teal-600"
                    />
                    <GradientStatCard
                        title="Total Units"
                        value={String(summary.total_units)}
                        trend="In stock"
                        icon={Warehouse}
                        from="from-blue-500"
                        to="to-indigo-600"
                    />
                    <GradientStatCard
                        title="Stock Value"
                        value={formatCurrency(summary.total_purchase_value)}
                        trend="Purchase cost"
                        icon={TrendingUp}
                        from="from-violet-500"
                        to="to-purple-600"
                    />
                    <GradientStatCard
                        title="Low Stock"
                        value={String(summary.low_stock_count)}
                        trend="Items below reorder level"
                        icon={AlertTriangle}
                        from="from-rose-500"
                        to="to-red-600"
                    />
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Stock Search</CardTitle>
                        <CardDescription>
                            Find medicines and check warehouse availability.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col gap-3 sm:flex-row">
                            <div className="grid flex-1 gap-2">
                                <Label htmlFor="search">Search</Label>
                                <div className="relative">
                                    <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="search"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Name, code or family..."
                                        className="pl-8"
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
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="border-b bg-muted/50">
                                    <tr>
                                        <th className="px-4 py-3 text-left font-medium">
                                            Medicine
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium">
                                            Family
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium">
                                            Type
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium">
                                            Stock
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium">
                                            Purchase Value
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium">
                                            Sale Value
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium">
                                            Profit
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {medicines.data.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="px-4 py-6 text-center text-muted-foreground"
                                            >
                                                No medicines found.
                                            </td>
                                        </tr>
                                    )}
                                    {medicines.data.map((medicine) => {
                                        const purchaseValue =
                                            medicine.stock_quantity *
                                            medicine.purchase_price;
                                        const saleValue =
                                            medicine.stock_quantity *
                                            medicine.sale_price;
                                        const profit =
                                            saleValue - purchaseValue;
                                        const isLow =
                                            medicine.stock_quantity <=
                                            medicine.reorder_level;

                                        return (
                                            <tr
                                                key={medicine.id}
                                                className="border-b last:border-0"
                                            >
                                                <td className="px-4 py-3 font-medium uppercase">
                                                    <div className="flex flex-col">
                                                        <span>
                                                            {medicine.name.toUpperCase()}
                                                        </span>
                                                        {medicine.code && (
                                                            <span className="font-mono text-xs text-muted-foreground">
                                                                {medicine.code}
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 uppercase">
                                                    {medicine.family?.name.toUpperCase() ?? '-'}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {medicine.type ? (
                                                        <Badge variant="outline">
                                                            {medicine.type}
                                                        </Badge>
                                                    ) : (
                                                        '-'
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {medicine.stock_quantity}{' '}
                                                    {medicine.unit}
                                                    {isLow && (
                                                        <Badge
                                                            variant="destructive"
                                                            className="ml-2"
                                                        >
                                                            Low
                                                        </Badge>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {formatCurrency(
                                                        purchaseValue,
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {formatCurrency(saleValue)}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className="font-medium text-emerald-600">
                                                        {formatCurrency(profit)}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
