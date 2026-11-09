import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    IconArrowLeft,
    IconBuildingBank,
    IconCalendar,
    IconCoin,
    IconPill,
    IconPrinter,
    IconReceipt,
    IconSend,
    IconStethoscope,
    IconUser,
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatCurrency } from '@/lib/utils';
import { dispense as prescriptionsDispense } from '@/routes/prescriptions';
import { index as prescriptionsIndex } from '@/routes/prescriptions';
import { sendToPharmacy as prescriptionsSendToPharmacy } from '@/routes/prescriptions';
import { sendToReception as prescriptionsSendToReception } from '@/routes/prescriptions';

interface Medicine {
    id: number;
    name: string;
    unit: string;
    sale_price: string;
}

interface PrescriptionItem {
    id: number;
    quantity: string;
    dosage: string;
    duration: string;
    instructions: string | null;
    medicine: Medicine;
    line_total: number;
}

interface Prescription {
    id: number;
    status: string;
    patient_guidance: string | null;
    created_at: string;
    visit: {
        id: number;
        patient: { full_name: string };
    };
    doctor: { name: string };
}

interface Props {
    prescription: Prescription;
    items: PrescriptionItem[];
    total: number;
    isPaid: boolean;
    paidInvoiceId: number | null;
}

function prescriptionStatus(status: string): string {
    switch (status) {
        case 'dispensed':
            return 'Dispensed';
        case 'sent':
            return 'Ready at Pharmacy';
        case 'pending':
            return 'Pending';
        default:
            return status;
    }
}

export default function PrescriptionsShow({
    prescription,
    items,
    total,
    isPaid,
    paidInvoiceId,
}: Props) {
    const handlePrint = () => {
        window.print();
    };

    const userRole = usePage().props.auth.user?.role;
    const isReceptionist = userRole === 'receptionist';
    const [sendingToReception, setSendingToReception] = useState(false);

    function handleSendToReception() {
        setSendingToReception(true);

        router.post(
            prescriptionsSendToReception.url(prescription.id),
            {},
            {
                onError: (errors) => {
                    toast.error('Failed to send prescription to reception', {
                        description:
                            Object.values(errors).flat().join(' ') ||
                            'Please try again.',
                    });
                },
                onFinish: () => {
                    setSendingToReception(false);
                },
            },
        );
    }

    useEffect(() => {
        if (isPaid || prescription.status === 'pending') {
            return;
        }

        const intervalId = setInterval(() => {
            router.reload({
                only: ['isPaid', 'paidInvoiceId', 'prescription'],
                preserveState: true,
                preserveScroll: true,
            });
        }, 3000);

        return () => clearInterval(intervalId);
    }, [isPaid, prescription.status]);

    return (
        <>
            <Head title={`Prescription #${prescription.id}`} />

            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4 print:bg-white print:p-0">
                <PageHeader
                    title={`Prescription #${prescription.id}`}
                    description="Pharmacy prescription review and dispensing"
                    icon={IconPill}
                    breadcrumbs={[
                        {
                            title: 'Prescriptions',
                            href: prescriptionsIndex(),
                        },
                        {
                            title: `#${prescription.id}`,
                            href: `#`,
                        },
                    ]}
                />

                <div className="grid gap-6 lg:grid-cols-3 print:hidden">
                    <div className="flex flex-col gap-6 lg:col-span-2">
                        <Card className="overflow-hidden border-none shadow-card">
                            <div className="bg-gradient-to-br from-brand-500 to-brand-700 px-6 py-5 text-white">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <p className="text-sm font-medium text-brand-100">
                                            Prescription
                                        </p>
                                        <h2 className="mt-1 text-3xl font-bold tracking-tight">
                                            #{prescription.id}
                                        </h2>
                                    </div>
                                    <StatusBadge
                                        status={prescriptionStatus(
                                            prescription.status,
                                        )}
                                    />
                                </div>
                            </div>

                            <CardContent className="grid gap-6 p-6 sm:grid-cols-2">
                                <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/30 dark:text-brand-300">
                                        <IconUser className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                            Patient
                                        </p>
                                        <p className="mt-0.5 text-lg font-semibold text-foreground">
                                            {
                                                prescription.visit.patient
                                                    .full_name
                                            }
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/30 dark:text-brand-300">
                                        <IconStethoscope className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                            Prescribed by
                                        </p>
                                        <p className="mt-0.5 text-lg font-semibold text-foreground">
                                            {prescription.doctor.name}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/30 dark:text-brand-300">
                                        <IconCalendar className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                            Date
                                        </p>
                                        <p className="mt-0.5 text-lg font-semibold text-foreground">
                                            {new Date(
                                                prescription.created_at,
                                            ).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/30 dark:text-brand-300">
                                        <IconBuildingBank className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                            Payment
                                        </p>
                                        <div className="mt-0.5 flex items-center gap-2">
                                            {isPaid ? (
                                                <Badge
                                                    variant="default"
                                                    className="bg-emerald-600 hover:bg-emerald-600"
                                                >
                                                    Paid
                                                </Badge>
                                            ) : (
                                                <Badge variant="secondary">
                                                    Awaiting Payment
                                                </Badge>
                                            )}
                                            {paidInvoiceId && (
                                                <Button
                                                    variant="link"
                                                    size="sm"
                                                    className="h-auto p-0 text-xs"
                                                    asChild
                                                >
                                                    <Link
                                                        href={`/invoices/${paidInvoiceId}`}
                                                    >
                                                        View Invoice
                                                    </Link>
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {prescription.patient_guidance && (
                            <Card className="border-none shadow-card">
                                <CardContent className="p-6">
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-300">
                                            <IconStethoscope className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                                Patient Guidance
                                            </p>
                                            <p className="mt-1 text-foreground">
                                                {prescription.patient_guidance}
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        <Card className="border-none shadow-card">
                            <CardHeader className="pb-4">
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <IconPill className="h-5 w-5 text-brand-600" />
                                    Prescribed Medicines
                                </CardTitle>
                                <CardDescription>
                                    Review dosage, quantity, and pricing before
                                    dispensing.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead className="border-b bg-muted/40">
                                            <tr>
                                                <th className="px-6 py-3.5 text-left font-semibold text-muted-foreground">
                                                    Medicine
                                                </th>
                                                <th className="px-6 py-3.5 text-left font-semibold text-muted-foreground">
                                                    Dosage
                                                </th>
                                                <th className="px-6 py-3.5 text-left font-semibold text-muted-foreground">
                                                    Duration
                                                </th>
                                                <th className="px-6 py-3.5 text-left font-semibold text-muted-foreground">
                                                    Notes
                                                </th>
                                                <th className="px-6 py-3.5 text-right font-semibold text-muted-foreground">
                                                    Qty
                                                </th>
                                                <th className="px-6 py-3.5 text-right font-semibold text-muted-foreground">
                                                    Price
                                                </th>
                                                <th className="px-6 py-3.5 text-right font-semibold text-muted-foreground">
                                                    Total
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {items.map((item) => (
                                                <tr
                                                    key={item.id}
                                                    className="border-b transition-colors last:border-0 hover:bg-muted/20"
                                                >
                                                    <td className="px-6 py-4 align-top">
                                                        <p className="font-semibold text-foreground">
                                                            {item.medicine.name.toUpperCase()}
                                                        </p>
                                                        {item.instructions && (
                                                            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                                                                {
                                                                    item.instructions
                                                                }
                                                            </p>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 align-top">
                                                        {item.dosage}
                                                    </td>
                                                    <td className="px-6 py-4 align-top">
                                                        {item.duration}
                                                    </td>
                                                    <td className="px-6 py-4 align-top text-muted-foreground">
                                                        {item.instructions ??
                                                            '-'}
                                                    </td>
                                                    <td className="px-6 py-4 text-right align-top tabular-nums">
                                                        {item.quantity}{' '}
                                                        {item.medicine.unit}
                                                    </td>
                                                    <td className="px-6 py-4 text-right align-top text-muted-foreground tabular-nums">
                                                        {formatCurrency(
                                                            item.medicine
                                                                .sale_price,
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-right align-top font-semibold text-foreground tabular-nums">
                                                        {formatCurrency(
                                                            item.line_total,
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
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base font-medium text-muted-foreground">
                                    Total Medicines
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-4xl font-bold tracking-tight text-foreground">
                                        {formatCurrency(total)}
                                    </span>
                                    <span className="text-sm text-muted-foreground">
                                        AFN
                                    </span>
                                </div>
                                <p className="mt-2 text-xs text-muted-foreground">
                                    Total before tax. Patient must pay at
                                    reception before dispensing.
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="border-none shadow-card">
                            <CardHeader className="pb-3">
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <IconCoin className="h-5 w-5 text-brand-600" />
                                    {isReceptionist ? 'Payment Status' : 'Pharmacy Actions'}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-3">
                                {isReceptionist ? (
                                    <p className="text-sm leading-relaxed text-muted-foreground">
                                        Payment is handled at reception. Use the
                                        Invoices page to record payment for this
                                        prescription.
                                    </p>
                                ) : prescription.status === 'pending' ? (
                                    <>
                                        <p className="text-sm leading-relaxed text-muted-foreground">
                                            Send this prescription to the
                                            pharmacy so they can prepare the
                                            medicines.
                                        </p>
                                        <Button className="w-full" asChild>
                                            <Link
                                                href={prescriptionsSendToPharmacy.url(
                                                    prescription.id,
                                                )}
                                                method="post"
                                                as="button"
                                                type="button"
                                            >
                                                <IconSend className="mr-2 h-4 w-4" />
                                                Send to Pharmacy
                                            </Link>
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="w-full"
                                            asChild
                                        >
                                            <Link href={prescriptionsIndex()}>
                                                <IconArrowLeft className="mr-2 h-4 w-4" />
                                                Back to Queue
                                            </Link>
                                        </Button>
                                    </>
                                ) : prescription.status === 'dispensed' ? (
                                    <>
                                        <p className="text-sm leading-relaxed text-muted-foreground">
                                            Prescription has been dispensed.
                                        </p>
                                        <Button
                                            className="w-full"
                                            onClick={handlePrint}
                                        >
                                            <IconPrinter className="mr-2 h-4 w-4" />
                                            Print Prescription
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="w-full"
                                            asChild
                                        >
                                            <Link href={prescriptionsIndex()}>
                                                <IconArrowLeft className="mr-2 h-4 w-4" />
                                                Back to Queue
                                            </Link>
                                        </Button>
                                    </>
                                ) : !isPaid ? (
                                    <>
                                        <p className="text-sm leading-relaxed text-muted-foreground">
                                            Patient needs to pay for these
                                            medicines at reception before they
                                            can be dispensed.
                                        </p>
                                        <Button
                                            variant="outline"
                                            className="w-full"
                                            disabled={sendingToReception}
                                            onClick={handleSendToReception}
                                        >
                                            <IconBuildingBank className="mr-2 h-4 w-4" />
                                            {sendingToReception
                                                ? 'Sending...'
                                                : 'Send to Reception for Payment'}
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="w-full"
                                            asChild
                                        >
                                            <Link href={prescriptionsIndex()}>
                                                <IconArrowLeft className="mr-2 h-4 w-4" />
                                                Back to Queue
                                            </Link>
                                        </Button>
                                    </>
                                ) : (
                                    <>
                                        <p className="text-sm leading-relaxed text-muted-foreground">
                                            Payment confirmed. Print the
                                            prescription label, then dispense
                                            the medicines.
                                        </p>
                                        <Button
                                            className="w-full"
                                            onClick={handlePrint}
                                        >
                                            <IconPrinter className="mr-2 h-4 w-4" />
                                            Print Prescription
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="w-full"
                                            asChild
                                        >
                                            <Link
                                                href={prescriptionsDispense.url(
                                                    prescription.id,
                                                )}
                                                method="post"
                                                as="button"
                                                type="button"
                                            >
                                                <IconReceipt className="mr-2 h-4 w-4" />
                                                Dispense Medicines
                                            </Link>
                                        </Button>
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div className="hidden print:block print:p-8">
                    <div className="mx-auto max-w-md">
                        <div className="text-center">
                            <h1 className="text-xl font-bold">
                                {document.title}
                            </h1>
                            <p className="text-sm text-gray-600">
                                Prescription Receipt
                            </p>
                        </div>

                        <div className="mt-6 space-y-1 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-600">
                                    Prescription #
                                </span>
                                <span className="font-semibold">
                                    {prescription.id}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Patient</span>
                                <span className="font-semibold">
                                    {prescription.visit.patient.full_name}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Doctor</span>
                                <span className="font-semibold">
                                    {prescription.doctor.name}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Date</span>
                                <span className="font-semibold">
                                    {new Date(
                                        prescription.created_at,
                                    ).toLocaleDateString()}
                                </span>
                            </div>
                        </div>

                        <div className="my-4 border-t border-dashed border-gray-400" />

                        <table className="w-full text-sm">
                            <tbody>
                                {items.map((item) => (
                                    <tr key={item.id}>
                                        <td className="py-1 align-top">
                                            {item.medicine.name.toUpperCase()}
                                            <span className="block text-xs text-gray-600">
                                                {item.dosage} · {item.duration}
                                            </span>
                                        </td>
                                        <td className="py-1 text-right align-top tabular-nums">
                                            {item.quantity} {item.medicine.unit}
                                        </td>
                                        <td className="py-1 text-right align-top tabular-nums">
                                            {formatCurrency(item.line_total)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div className="my-4 border-t border-dashed border-gray-400" />

                        <div className="flex justify-between text-base font-bold">
                            <span>Total</span>
                            <span>{formatCurrency(total)}</span>
                        </div>

                        {isPaid && (
                            <div className="mt-4 text-center text-sm font-semibold text-emerald-700">
                                PAID
                            </div>
                        )}

                        <div className="mt-6 text-center text-xs text-gray-500">
                            Thank you for your visit. Get well soon!
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
