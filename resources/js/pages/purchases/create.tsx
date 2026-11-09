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

interface SupplierOption {
    id: number;
    name: string;
    company_name: string | null;
    payment_terms: string | null;
}

interface Props {
    medicines: Medicine[];
    suppliers?: SupplierOption[];
}

export default function PurchasesCreate({ medicines, suppliers = [] }: Props) {
    const [medicineId, setMedicineId] = useState('');
    const [quantity, setQuantity] = useState('');
    const [unitPrice, setUnitPrice] = useState('');
    const [supplierId, setSupplierId] = useState('');
    const [paymentStatus, setPaymentStatus] = useState('paid');
    const [paidAmount, setPaidAmount] = useState('');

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
                                    Select the medicine, quantity purchased, and
                                    supplier details.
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

                                {/* Supplier Selection */}
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="grid gap-2">
                                        <Label htmlFor="supplier_id">Registered Supplier</Label>
                                        <select
                                            id="supplier_id"
                                            name="supplier_id"
                                            value={supplierId}
                                            onChange={(e) => setSupplierId(e.target.value)}
                                            className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                                        >
                                            <option value="">(Custom / Direct Entry)</option>
                                            {suppliers.map((sup) => (
                                                <option key={sup.id} value={sup.id}>
                                                    {sup.name} {sup.payment_terms ? `(${sup.payment_terms})` : ''}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="supplier">Custom Supplier Name</Label>
                                        <Input
                                            id="supplier"
                                            name="supplier"
                                            placeholder={supplierId ? 'Optional override' : 'Enter vendor name'}
                                        />
                                        {errors.supplier && (
                                            <p className="text-sm text-destructive">
                                                {errors.supplier}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Billing & Payables Options */}
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="grid gap-2">
                                        <Label htmlFor="invoice_reference">Invoice / Bill Reference #</Label>
                                        <Input
                                            id="invoice_reference"
                                            name="invoice_reference"
                                            placeholder="e.g. INV-2026-904"
                                        />
                                        {errors.invoice_reference && (
                                            <p className="text-sm text-destructive">
                                                {errors.invoice_reference}
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="payment_status">Payment Status</Label>
                                        <select
                                            id="payment_status"
                                            name="payment_status"
                                            value={paymentStatus}
                                            onChange={(e) => setPaymentStatus(e.target.value)}
                                            className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                                        >
                                            <option value="paid">Paid (Settled in full)</option>
                                            <option value="partial">Partial Payment</option>
                                            <option value="unpaid">Unpaid (Credit / On Account)</option>
                                        </select>
                                    </div>
                                </div>

                                {paymentStatus === 'partial' && (
                                    <div className="grid gap-2">
                                        <Label htmlFor="paid_amount">Initial Paid Amount (AFN)</Label>
                                        <Input
                                            id="paid_amount"
                                            name="paid_amount"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            max={calculatedTotal > 0 ? calculatedTotal : undefined}
                                            value={paidAmount}
                                            onChange={(e) => setPaidAmount(e.target.value)}
                                            placeholder="Enter amount paid upfront"
                                            required
                                        />
                                        {errors.paid_amount && (
                                            <p className="text-sm text-destructive">
                                                {errors.paid_amount}
                                            </p>
                                        )}
                                    </div>
                                )}

                                {(paymentStatus === 'unpaid' || paymentStatus === 'partial') && (
                                    <div className="grid gap-2">
                                        <Label htmlFor="due_date">Due Date</Label>
                                        <Input
                                            id="due_date"
                                            name="due_date"
                                            type="date"
                                        />
                                        {errors.due_date && (
                                            <p className="text-sm text-destructive">
                                                {errors.due_date}
                                            </p>
                                        )}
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
