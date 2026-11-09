import { Form, Head } from '@inertiajs/react';
import {
    IconFileDescription,
    IconPrinter,
    IconReceipt,
} from '@tabler/icons-react';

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
import { Separator } from '@/components/ui/separator';
import { formatCurrency } from '@/lib/utils';
import { pay as invoicesPay } from '@/routes/invoices';
import { receipt as invoicesReceipt } from '@/routes/invoices';
import { prescription as invoicesPrescription } from '@/routes/invoices';

interface InvoiceItem {
    description: string;
    quantity: number;
    unit_price: string;
    total_price: string;
}

interface Invoice {
    id: number;
    invoice_number: string;
    total_amount: string;
    paid_amount: string;
    status: string;
    paid_at: string | null;
    patient: { full_name: string };
    visit: { id: number } | null;
    items: InvoiceItem[];
}

interface PrescriptionMedicine {
    id: number;
    name: string;
    unit: string;
}

interface PrescriptionItem {
    id: number;
    quantity: string;
    dosage: string;
    duration: string;
    instructions: string | null;
    medicine: PrescriptionMedicine;
}

interface Prescription {
    id: number;
    patient_guidance: string | null;
    doctor: { name: string };
    visit: {
        patient: { full_name: string };
    };
    items: PrescriptionItem[];
}

interface Props {
    invoice: Invoice;
    prescription: Prescription | null;
}

function statusBadge(status: string) {
    switch (status) {
        case 'paid':
            return <Badge variant="default">Paid</Badge>;
        case 'partial':
            return <Badge variant="secondary">Partial</Badge>;
        default:
            return <Badge variant="outline">Pending</Badge>;
    }
}

export default function InvoicesShow({ invoice, prescription }: Props) {
    const remaining =
        parseFloat(invoice.total_amount) - parseFloat(invoice.paid_amount);
    const isPaid = invoice.status === 'paid';
    const isPending = invoice.status === 'pending';

    return (
        <>
            <Head title={`Invoice ${invoice.invoice_number}`} />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Invoice {invoice.invoice_number}
                    </h1>
                    <p className="text-muted-foreground">
                        Invoice details and payment status.
                    </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="flex flex-col gap-6 lg:col-span-2">
                        <Card className="overflow-hidden border-none shadow-card">
                            <div className="bg-gradient-to-br from-brand-500 to-brand-700 px-6 py-5 text-white">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <p className="text-sm font-medium text-brand-100">
                                            Invoice
                                        </p>
                                        <h2 className="mt-1 text-3xl font-bold tracking-tight">
                                            {invoice.invoice_number}
                                        </h2>
                                    </div>
                                    {statusBadge(invoice.status)}
                                </div>
                            </div>

                            <CardContent className="grid gap-6 p-6 sm:grid-cols-2">
                                <div>
                                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                        Patient
                                    </p>
                                    <p className="mt-1 text-lg font-semibold text-foreground">
                                        {invoice.patient.full_name}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                        Visit
                                    </p>
                                    <p className="mt-1 text-lg font-semibold text-foreground">
                                        {invoice.visit
                                            ? `Visit #${invoice.visit.id}`
                                            : 'No visit linked'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                        Total Amount
                                    </p>
                                    <p className="mt-1 text-lg font-semibold text-foreground">
                                        {formatCurrency(invoice.total_amount)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                        Paid Amount
                                    </p>
                                    <p className="mt-1 text-lg font-semibold text-foreground">
                                        {formatCurrency(invoice.paid_amount)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                        Remaining
                                    </p>
                                    <p className="mt-1 text-lg font-semibold text-foreground">
                                        {formatCurrency(remaining)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                        Payment Date
                                    </p>
                                    <p className="mt-1 text-lg font-semibold text-foreground">
                                        {invoice.paid_at
                                            ? new Date(
                                                  invoice.paid_at,
                                              ).toLocaleString()
                                            : 'Not paid yet'}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-none shadow-card">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <IconReceipt className="h-5 w-5 text-brand-600" />
                                    Invoice Items
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead className="border-b bg-muted/40">
                                            <tr>
                                                <th className="px-6 py-3.5 text-left font-semibold text-muted-foreground">
                                                    Description
                                                </th>
                                                <th className="px-6 py-3.5 text-left font-semibold text-muted-foreground">
                                                    Quantity
                                                </th>
                                                <th className="px-6 py-3.5 text-right font-semibold text-muted-foreground">
                                                    Unit Price
                                                </th>
                                                <th className="px-6 py-3.5 text-right font-semibold text-muted-foreground">
                                                    Total
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {invoice.items.map((item) => (
                                                <tr
                                                    key={item.description}
                                                    className="border-b transition-colors last:border-0 hover:bg-muted/20"
                                                >
                                                    <td className="px-6 py-4">
                                                        {item.description}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {item.quantity}
                                                    </td>
                                                    <td className="px-6 py-4 text-right tabular-nums text-muted-foreground">
                                                        {formatCurrency(
                                                            item.unit_price,
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-right font-semibold tabular-nums">
                                                        {formatCurrency(
                                                            item.total_price,
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="flex flex-col gap-6">
                        <Card className="border-none shadow-card">
                            <CardHeader className="pb-3">
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <IconPrinter className="h-5 w-5 text-brand-600" />
                                    Payment Actions
                                </CardTitle>
                                <CardDescription>
                                    Record payment or print documents.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-4">
                                {isPaid ? (
                                    <>
                                        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-center dark:bg-emerald-950/20">
                                            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                                                Payment Complete
                                            </p>
                                            <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-300">
                                                This invoice has been fully
                                                paid.
                                            </p>
                                        </div>
                                        <Button asChild>
                                            <a
                                                href={invoicesReceipt.url(
                                                    invoice.id,
                                                )}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <IconReceipt className="mr-2 h-4 w-4" />
                                                Print Receipt (3x4)
                                            </a>
                                        </Button>
                                        {prescription && (
                                            <Button variant="outline" asChild>
                                                <a
                                                    href={invoicesPrescription.url(
                                                        invoice.id,
                                                    )}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    <IconFileDescription className="mr-2 h-4 w-4" />
                                                    Print Prescription (A4)
                                                </a>
                                            </Button>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        <div
                                            className={`rounded-lg border p-4 text-center ${
                                                isPending
                                                    ? 'border-amber-200 bg-amber-50 dark:bg-amber-950/20'
                                                    : 'border-blue-200 bg-blue-50 dark:bg-blue-950/20'
                                            }`}
                                        >
                                            <p
                                                className={`text-sm font-semibold ${
                                                    isPending
                                                        ? 'text-amber-700 dark:text-amber-400'
                                                        : 'text-blue-700 dark:text-blue-400'
                                                }`}
                                            >
                                                {isPending
                                                    ? 'Payment Pending'
                                                    : 'Partial Payment'}
                                            </p>
                                            <p
                                                className={`mt-1 text-xs ${
                                                    isPending
                                                        ? 'text-amber-600 dark:text-amber-300'
                                                        : 'text-blue-600 dark:text-blue-300'
                                                }`}
                                            >
                                                Remaining amount:{' '}
                                                {formatCurrency(remaining)}
                                            </p>
                                        </div>

                                        <Form
                                            method="post"
                                            action={invoicesPay.url(
                                                invoice.id,
                                            )}
                                        >
                                            {({ processing, errors }) => (
                                                <div className="grid gap-4">
                                                    <div className="grid gap-2">
                                                        <Label htmlFor="amount">
                                                            Payment Amount
                                                        </Label>
                                                        <Input
                                                            id="amount"
                                                            name="amount"
                                                            type="number"
                                                            step="0.01"
                                                            min={0.01}
                                                            max={remaining}
                                                            defaultValue={remaining.toFixed(
                                                                2,
                                                            )}
                                                            required
                                                        />
                                                        {errors.amount && (
                                                            <p className="text-sm text-red-600">
                                                                {errors.amount}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <Button
                                                        type="submit"
                                                        disabled={processing}
                                                    >
                                                        <IconReceipt className="mr-2 h-4 w-4" />
                                                        {processing
                                                            ? 'Recording...'
                                                            : 'Record Payment'}
                                                    </Button>
                                                </div>
                                            )}
                                        </Form>
                                    </>
                                )}
                            </CardContent>
                        </Card>

                        {prescription && (
                            <Card className="border-none shadow-card">
                                <CardHeader className="pb-3">
                                    <CardTitle className="flex items-center gap-2 text-lg">
                                        <IconFileDescription className="h-5 w-5 text-brand-600" />
                                        Linked Prescription
                                    </CardTitle>
                                    <CardDescription>
                                        Prescription #{prescription.id} by Dr.{' '}
                                        {prescription.doctor.name}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        <div className="rounded-md bg-muted p-3 text-sm">
                                            <p className="font-semibold text-muted-foreground">
                                                Patient Guidance
                                            </p>
                                            <p className="mt-1">
                                                {prescription.patient_guidance ||
                                                    'No guidance recorded.'}
                                            </p>
                                        </div>
                                        <Separator />
                                        <div className="space-y-2">
                                            {prescription.items.map((item) => (
                                                <div
                                                    key={item.id}
                                                    className="flex items-start justify-between text-sm"
                                                >
                                                    <div>
                                                        <p className="font-medium uppercase">
                                                            {item.medicine.name.toUpperCase()}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {item.dosage} ·{' '}
                                                            {item.duration}
                                                        </p>
                                                    </div>
                                                    <p className="tabular-nums text-muted-foreground">
                                                        {item.quantity}{' '}
                                                        {item.medicine.unit}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                        {isPaid && (
                                            <Button
                                                className="w-full"
                                                asChild
                                            >
                                                <a
                                                    href={invoicesPrescription.url(
                                                        invoice.id,
                                                    )}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    <IconPrinter className="mr-2 h-4 w-4" />
                                                    Print Prescription
                                                </a>
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
