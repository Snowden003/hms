import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Package } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { formatCurrency } from '@/lib/utils';
import { index as indexInventoryRoute } from '@/routes/inventory';

interface Medicine {
    id: number;
    name: string;
    code: string | null;
    page_number: string | null;
    manufacturing_date: string | null;
    expiration_date: string | null;
    category: string | null;
    family: { id: number; name: string } | null;
    type: string | null;
    company: string | null;
    dosage: string | null;
    unit: string;
    stock_quantity: number;
    reorder_level: number;
    unit_price: number;
    purchase_price: number;
    sale_price: number;
    purchases_count: number;
    prescription_items_count: number;
    over_the_counter_sale_items_count: number;
}

interface Props {
    medicine: Medicine;
}

export default function InventoryShow({ medicine }: Props) {
    const isLowStock = medicine.stock_quantity <= medicine.reorder_level;

    return (
        <div className="space-y-6 p-4 sm:p-6 lg:p-8">
            <Head title={medicine.name.toUpperCase()} />
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight uppercase">
                            {medicine.name.toUpperCase()}
                        </h1>
                        <p className="text-muted-foreground">
                            Medicine details and inventory history.
                        </p>
                    </div>
                    <Button size="sm" variant="outline" asChild>
                        <Link href={indexInventoryRoute.url()}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Inventory
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 uppercase">
                            <Package className="h-5 w-5 text-emerald-500" />
                            {medicine.name.toUpperCase()}
                            {medicine.type && (
                                <Badge variant="outline">{medicine.type}</Badge>
                            )}
                        </CardTitle>
                        <CardDescription>
                            {medicine.code && (
                                <span className="font-mono">
                                    {medicine.code}
                                </span>
                            )}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-6 sm:grid-cols-2">
                        <div>
                            <h3 className="text-sm font-medium text-muted-foreground">
                                Family
                            </h3>
                            <p className="text-lg font-semibold uppercase">
                                {medicine.family?.name.toUpperCase() ?? '-'}
                            </p>
                        </div>
                        <div>
                            <h3 className="text-sm font-medium text-muted-foreground">
                                Code / Page Number
                            </h3>
                            <p className="text-lg font-semibold">
                                {medicine.code ?? '-'} {medicine.page_number ? `(Page: ${medicine.page_number})` : ''}
                            </p>
                        </div>
                        <div>
                            <h3 className="text-sm font-medium text-muted-foreground">
                                Category
                            </h3>
                            <p className="text-lg font-semibold">
                                {medicine.category ?? '-'}
                            </p>
                        </div>
                        <div>
                            <h3 className="text-sm font-medium text-muted-foreground">
                                Manufacturing & Expiration Dates
                            </h3>
                            <p className="text-lg font-semibold">
                                Mfg: {medicine.manufacturing_date ? medicine.manufacturing_date.split('T')[0] : '-'} <br />
                                Exp: {medicine.expiration_date ? medicine.expiration_date.split('T')[0] : '-'}
                            </p>
                        </div>
                        <div>
                            <h3 className="text-sm font-medium text-muted-foreground">
                                Company
                            </h3>
                            <p className="text-lg font-semibold uppercase">
                                {medicine.company?.toUpperCase() ?? '-'}
                            </p>
                        </div>
                        <div>
                            <h3 className="text-sm font-medium text-muted-foreground">
                                Dosage
                            </h3>
                            <p className="text-lg font-semibold uppercase">
                                {medicine.dosage?.toUpperCase() ?? '-'}
                            </p>
                        </div>
                        <div>
                            <h3 className="text-sm font-medium text-muted-foreground">
                                Stock
                            </h3>
                            <p className="text-lg font-semibold">
                                {medicine.stock_quantity} {medicine.unit}
                                {isLowStock && (
                                    <Badge
                                        variant="destructive"
                                        className="ml-2"
                                    >
                                        Low Stock
                                    </Badge>
                                )}
                            </p>
                        </div>
                        <div>
                            <h3 className="text-sm font-medium text-muted-foreground">
                                Reorder Level
                            </h3>
                            <p className="text-lg font-semibold">
                                {medicine.reorder_level} {medicine.unit}
                            </p>
                        </div>

                        <Separator className="sm:col-span-2" />

                        <div className="sm:col-span-2">
                            <h3 className="text-sm font-medium text-muted-foreground">
                                Full Name & Dosage
                            </h3>
                            <p className="text-lg font-semibold uppercase">
                                {medicine.name.toUpperCase()} {medicine.dosage?.toUpperCase() ?? ''}
                            </p>
                        </div>

                        <Separator className="sm:col-span-2" />

                        <div>
                            <h3 className="text-sm font-medium text-muted-foreground">
                                Purchase Price
                            </h3>
                            <p className="text-lg font-semibold">
                                {formatCurrency(medicine.purchase_price)}
                            </p>
                        </div>
                        <div>
                            <h3 className="text-sm font-medium text-muted-foreground">
                                Sale Price
                            </h3>
                            <p className="text-lg font-semibold">
                                {formatCurrency(medicine.sale_price)}
                            </p>
                        </div>

                        <Separator className="sm:col-span-2" />

                        <div>
                            <h3 className="text-sm font-medium text-muted-foreground">
                                Purchases
                            </h3>
                            <p className="text-lg font-semibold">
                                {medicine.purchases_count}
                            </p>
                        </div>
                        <div>
                            <h3 className="text-sm font-medium text-muted-foreground">
                                Prescription Uses
                            </h3>
                            <p className="text-lg font-semibold">
                                {medicine.prescription_items_count}
                            </p>
                        </div>
                        <div className="sm:col-span-2">
                            <h3 className="text-sm font-medium text-muted-foreground">
                                Over-the-Counter Sales
                            </h3>
                            <p className="text-lg font-semibold">
                                {medicine.over_the_counter_sale_items_count}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
