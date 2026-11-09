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
import { index as indexSaleRoute } from '@/routes/over-the-counter-sales';

interface Medicine {
    id: number;
    name: string;
    unit: string;
    stock_quantity: number;
    unit_price: number;
}

interface Props {
    medicines: Medicine[];
}

interface SaleItem {
    medicine_id: string;
    quantity: string;
}

export default function SalesCreate({ medicines }: Props) {
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [items, setItems] = useState<SaleItem[]>([
        { medicine_id: '', quantity: '' },
    ]);

    const addItem = () => {
        setItems([...items, { medicine_id: '', quantity: '' }]);
    };

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const updateItem = (
        index: number,
        field: keyof SaleItem,
        value: string,
    ) => {
        const next = [...items];
        next[index] = { ...next[index], [field]: value };
        setItems(next);
    };

    const total = items.reduce((sum, item) => {
        const medicine = medicines.find(
            (m) => String(m.id) === item.medicine_id,
        );

        return (
            sum + (medicine ? Number(item.quantity) * medicine.unit_price : 0)
        );
    }, 0);

    return (
        <>
            <Head title="New Sale" />

            <PageHeader
                title="New Sale"
                description="Sell medicine over the counter or record an external prescription."
                breadcrumbs={[
                    { title: 'Sales', href: indexSaleRoute() },
                    { title: 'New', href: '#' },
                ]}
            />

            <Form
                method="post"
                action="/over-the-counter-sales"
                className="mx-auto w-full max-w-3xl"
            >
                {({ processing, errors }) => (
                    <Card>
                        <CardHeader>
                            <CardTitle>Sale Details</CardTitle>
                            <CardDescription>
                                Enter customer details and add medicines.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-6">
                            <div className="grid gap-2">
                                <Label htmlFor="customer_name">
                                    Customer Name
                                </Label>
                                <Input
                                    id="customer_name"
                                    name="customer_name"
                                    value={customerName}
                                    onChange={(e) =>
                                        setCustomerName(e.target.value)
                                    }
                                    required
                                />
                                {errors.customer_name && (
                                    <p className="text-sm text-red-600">
                                        {errors.customer_name}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="customer_phone">
                                    Customer Phone
                                </Label>
                                <Input
                                    id="customer_phone"
                                    name="customer_phone"
                                    value={customerPhone}
                                    onChange={(e) =>
                                        setCustomerPhone(e.target.value)
                                    }
                                />
                                {errors.customer_phone && (
                                    <p className="text-sm text-red-600">
                                        {errors.customer_phone}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-4">
                                <div className="flex items-center justify-between">
                                    <Label>Medicines</Label>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={addItem}
                                    >
                                        Add Medicine
                                    </Button>
                                </div>

                                {errors.items && (
                                    <p className="text-sm text-red-600">
                                        {errors.items}
                                    </p>
                                )}

                                {items.map((item, index) => {
                                    const medicine = medicines.find(
                                        (m) =>
                                            String(m.id) === item.medicine_id,
                                    );

                                    return (
                                        <div
                                            key={index}
                                            className="grid gap-3 rounded-lg border p-3"
                                        >
                                            <div className="grid gap-2">
                                                <Label
                                                    htmlFor={`medicine_id_${index}`}
                                                >
                                                    Medicine
                                                </Label>
                                                <select
                                                    id={`medicine_id_${index}`}
                                                    name={`items[${index}][medicine_id]`}
                                                    value={item.medicine_id}
                                                    onChange={(e) =>
                                                        updateItem(
                                                            index,
                                                            'medicine_id',
                                                            e.target.value,
                                                        )
                                                    }
                                                    required
                                                    className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                                                >
                                                    <option value="">
                                                        Select medicine
                                                    </option>
                                                    {medicines.map(
                                                        (medicine) => (
                                                            <option
                                                                key={
                                                                    medicine.id
                                                                }
                                                                value={
                                                                    medicine.id
                                                                }
                                                            >
                                                                {medicine.name.toUpperCase()}{' '}
                                                                (
                                                                {
                                                                    medicine.stock_quantity
                                                                }{' '}
                                                                {medicine.unit}){' '}
                                                                —{' '}
                                                                {new Intl.NumberFormat(
                                                                    'en-US',
                                                                    {
                                                                        style: 'currency',
                                                                        currency:
                                                                            'USD',
                                                                    },
                                                                ).format(
                                                                    medicine.unit_price,
                                                                )}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </div>

                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="grid gap-2">
                                                    <Label
                                                        htmlFor={`quantity_${index}`}
                                                    >
                                                        Quantity
                                                    </Label>
                                                    <Input
                                                        id={`quantity_${index}`}
                                                        name={`items[${index}][quantity]`}
                                                        type="number"
                                                        step="0.01"
                                                        min="0.01"
                                                        value={item.quantity}
                                                        onChange={(e) =>
                                                            updateItem(
                                                                index,
                                                                'quantity',
                                                                e.target.value,
                                                            )
                                                        }
                                                        required
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label>Line Total</Label>
                                                    <p className="flex h-9 items-center rounded-md border border-input px-3 text-sm">
                                                        {medicine &&
                                                        item.quantity
                                                            ? new Intl.NumberFormat(
                                                                  'en-US',
                                                                  {
                                                                      style: 'currency',
                                                                      currency:
                                                                          'USD',
                                                                  },
                                                              ).format(
                                                                  medicine.unit_price *
                                                                      Number(
                                                                          item.quantity,
                                                                      ),
                                                              )
                                                            : '—'}
                                                    </p>
                                                </div>
                                            </div>

                                            {items.length > 1 && (
                                                <Button
                                                    type="button"
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={() =>
                                                        removeItem(index)
                                                    }
                                                >
                                                    Remove
                                                </Button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="rounded-lg border bg-muted/50 p-4">
                                <p className="text-sm text-muted-foreground">
                                    Estimated Total
                                </p>
                                <p className="text-2xl font-semibold">
                                    {new Intl.NumberFormat('en-US', {
                                        style: 'currency',
                                        currency: 'USD',
                                    }).format(total)}
                                </p>
                            </div>

                            <Button type="submit" disabled={processing}>
                                Save Sale
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </Form>
        </>
    );
}
