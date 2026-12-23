import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';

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
import { PageHeader } from '@/components/ui/page-header';
import { formatCurrency } from '@/lib/utils';
import { index as indexPurchaseRoute } from '@/routes/purchases';

interface Medicine {
    id: number;
    name: string;
    unit: string;
    stock_quantity: number;
    purchase_price: number;
}

interface Props {
    medicines: Medicine[];
}

export default function PurchasesCreate({ medicines }: Props) {
    const [medicineId, setMedicineId] = useState('');
    const [quantity, setQuantity] = useState('');
    const [unitPrice, setUnitPrice] = useState('');

    const selectedMedicine = medicines.find(
        (medicine) => String(medicine.id) === medicineId,
    );

    const calculatedTotal =
        quantity && unitPrice ? Number(quantity) * Number(unitPrice) : 0;

    return (
        <>
            <Head title="Record Purchase" />

            <div className="space-y-6 p-6 lg:p-8">
                <PageHeader
                    title="Record Purchase"
                    description="Buy medicine and add the received stock to inventory."
                    breadcrumbs={[
                        { title: 'Purchases', href: indexPurchaseRoute() },
                        { title: 'Record', href: '#' },
                    ]}
                />

                <Form
                    method="post"
                    action="/purchases"
                    className="mx-auto w-full max-w-2xl"
                >
                    {({ processing, errors }) => (
                        <Card className="rounded-2xl border-border/60 shadow-card">
                            <CardHeader>
                                <CardTitle>Purchase Details</CardTitle>
                                <CardDescription>
                                    Select the medicine, quantity purchased,
                                    and unit price.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-6">
                                <div className="grid gap-2">
                                    <Label htmlFor="medicine_id">Medicine</Label>
                                    <select
                                        id="medicine_id"
                                        name="medicine_id"
                                        value={medicineId}
                                        onChange={(e) => {
                                            setMedicineId(e.target.value);
                                            const medicine = medicines.find(
                                                (m) =>
                                                    String(m.id) === e.target.value,
                                            );
                                            setUnitPrice(
                                                medicine
                                                    ? String(
                                                          medicine.purchase_price,
                                                      )
                                                    : '',
                                            );
                                        }}
                                        required
                                        className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                                    >
                                        <option value="">Select medicine</option>
                                        {medicines.map((medicine) => (
                                            <option
                                                key={medicine.id}
                                                value={medicine.id}
                                            >
                                                {medicine.name.toUpperCase()} (
                                                {medicine.stock_quantity}{' '}
                                                {medicine.unit})
                                            </option>
                                        ))}
                                    </select>
                                    {errors.medicine_id && (
                                        <p className="text-sm text-destructive">
                                            {errors.medicine_id}
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="quantity">Quantity</Label>
                                        <Input
                                            id="quantity"
                                            name="quantity"
                                            type="number"
                                            step="0.01"
                                            min="0.01"
                                            value={quantity}
                                            onChange={(e) =>
                                                setQuantity(e.target.value)
                                            }
                                            required
                                        />
                                        {errors.quantity && (
                                            <p className="text-sm text-destructive">
                                                {errors.quantity}
                                            </p>
                                        )}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="unit_price">
                                            Unit Price
                                        </Label>
                                        <Input
                                            id="unit_price"
                                            name="unit_price"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={unitPrice}
                                            onChange={(e) =>
                                                setUnitPrice(e.target.value)
                                            }
                                            required
                                        />
                                        {errors.unit_price && (
                                            <p className="text-sm text-destructive">
                                                {errors.unit_price}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {selectedMedicine && quantity && unitPrice && (
                                    <div className="rounded-xl border border-border/50 bg-muted/30 p-4">
                                        <p className="text-xs text-muted-foreground">
                                            Calculated Purchase Total
                                        </p>
                                        <p className="text-xl font-bold text-foreground">
                                            {formatCurrency(calculatedTotal)}
                                        </p>
                                    </div>
                                )}

                                <div className="grid gap-2">
                                    <Label htmlFor="purchased_at">
                                        Purchase Date
                                    </Label>
                                    <Input
                                        id="purchased_at"
                                        name="purchased_at"
                                        type="datetime-local"
                                        defaultValue={new Date()
                                            .toISOString()
                                            .slice(0, 16)}
                                    />
                                    {errors.purchased_at && (
                                        <p className="text-sm text-destructive">
                                            {errors.purchased_at}
                                        </p>
                                    )}
                                </div>

                                <Button type="submit" disabled={processing} className="w-full">
                                    {processing ? 'Recording...' : 'Save Purchase'}
                                </Button>
                            </CardContent>
                        </Card>
                    )}
                </Form>
            </div>
        </>
    );
}
