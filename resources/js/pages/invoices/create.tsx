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

interface Patient {
    id: number;
    full_name: string;
}

interface Visit {
    id: number;
    patient: { full_name: string };
}

interface Props {
    patients: Patient[];
    visits: Visit[];
    preselectedVisitId?: number;
}

export default function InvoicesCreate({
    patients,
    visits,
    preselectedVisitId,
}: Props) {
    const [items, setItems] = useState([
        { description: '', quantity: '1', unit_price: '' },
    ]);

    const addItem = () => {
        setItems([
            ...items,
            { description: '', quantity: '1', unit_price: '' },
        ]);
    };

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const updateItem = (index: number, field: string, value: string) => {
        const next = [...items];
        next[index] = { ...next[index], [field]: value };
        setItems(next);
    };

    return (
        <>
            <Head title="New Invoice" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        New Invoice
                    </h1>
                    <p className="text-muted-foreground">
                        Create an invoice for services or medicines.
                    </p>
                </div>

                <Form
                    method="post"
                    action="/invoices"
                    className="mx-auto w-full max-w-3xl"
                >
                    {({ processing, errors }) => (
                        <Card>
                            <CardHeader>
                                <CardTitle>Invoice Details</CardTitle>
                                <CardDescription>
                                    Select patient and add line items.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-6">
                                <div className="grid gap-2">
                                    <Label htmlFor="patient_id">Patient</Label>
                                    <select
                                        id="patient_id"
                                        name="patient_id"
                                        required
                                        className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                                    >
                                        <option value="">Select patient</option>
                                        {patients.map((patient) => (
                                            <option
                                                key={patient.id}
                                                value={patient.id}
                                            >
                                                {patient.full_name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.patient_id && (
                                        <p className="text-sm text-red-600">
                                            {errors.patient_id}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="visit_id">Visit</Label>
                                    <select
                                        id="visit_id"
                                        name="visit_id"
                                        defaultValue={preselectedVisitId}
                                        className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                                    >
                                        <option value="">No visit</option>
                                        {visits.map((visit) => (
                                            <option
                                                key={visit.id}
                                                value={visit.id}
                                            >
                                                {visit.patient.full_name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.visit_id && (
                                        <p className="text-sm text-red-600">
                                            {errors.visit_id}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-4">
                                    <div className="flex items-center justify-between">
                                        <Label>Items</Label>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={addItem}
                                        >
                                            Add Item
                                        </Button>
                                    </div>

                                    {errors.items && (
                                        <p className="text-sm text-red-600">
                                            {errors.items}
                                        </p>
                                    )}

                                    {items.map((item, index) => (
                                        <div
                                            key={index}
                                            className="grid gap-3 rounded-lg border p-3"
                                        >
                                            <div className="grid gap-2">
                                                <Label
                                                    htmlFor={`description_${index}`}
                                                >
                                                    Description
                                                </Label>
                                                <Input
                                                    id={`description_${index}`}
                                                    name={`items[${index}][description]`}
                                                    value={item.description}
                                                    onChange={(e) =>
                                                        updateItem(
                                                            index,
                                                            'description',
                                                            e.target.value,
                                                        )
                                                    }
                                                    required
                                                />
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
                                                        min="1"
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
                                                    <Label
                                                        htmlFor={`unit_price_${index}`}
                                                    >
                                                        Unit Price
                                                    </Label>
                                                    <Input
                                                        id={`unit_price_${index}`}
                                                        name={`items[${index}][unit_price]`}
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        value={item.unit_price}
                                                        onChange={(e) =>
                                                            updateItem(
                                                                index,
                                                                'unit_price',
                                                                e.target.value,
                                                            )
                                                        }
                                                        required
                                                    />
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
                                    ))}
                                </div>

                                <Button type="submit" disabled={processing}>
                                    Create Invoice
                                </Button>
                            </CardContent>
                        </Card>
                    )}
                </Form>
            </div>
        </>
    );
}
