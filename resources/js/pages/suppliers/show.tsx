import { Form, Head, Link } from '@inertiajs/react';
import {
    IconAlertCircle,
    IconArrowLeft,
    IconBuildingStore,
    IconCheck,
    IconClock,
    IconCoin,
    IconCreditCard,
    IconEdit,
    IconFileInvoice,
    IconMail,
    IconMapPin,
    IconPhone,
    IconPlus,
    IconReceipt,
    IconUser,
    IconWallet,
} from '@tabler/icons-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Textarea } from '@/components/ui/textarea';
import { useI18n } from '@/i18n';
import { cn, formatCurrency } from '@/lib/utils';
import { create as createPurchaseRoute } from '@/routes/purchases';
import {
    edit as editSupplierRoute,
    index as indexSupplierRoute,
} from '@/routes/suppliers';
import { store as storeSupplierPaymentRoute } from '@/routes/suppliers/payments';

interface PurchaseRecord {
    id: number;
    medicine: { name: string; unit: string };
    quantity: number | string;
    unit_price: number | string;
    total_price: number | string;
    paid_amount: number | string;
    payment_status: string;
    invoice_reference: string | null;
    due_date: string | null;
    purchased_at: string;
}

interface PaymentRecord {
    id: number;
    amount: number | string;
    payment_method: string;
    reference_number: string | null;
    paid_at: string;
    notes: string | null;
    recorder?: { name: string } | null;
    medicine_purchase?: {
        invoice_reference: string | null;
        medicine?: { name: string } | null;
    } | null;
}

interface SupplierShowProps {
    supplier: {
        id: number;
        name: string;
        company_name: string | null;
        contact_person: string | null;
        email: string | null;
        phone: string | null;
        address: string | null;
        tax_number: string | null;
        payment_terms: string | null;
        notes: string | null;
        is_active: boolean;
        purchases_count: number;
    };
    purchases: {
        data: PurchaseRecord[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    payments: {
        data: PaymentRecord[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    unpaidPurchases: PurchaseRecord[];
    balance: {
        total_purchased: number;
        total_paid: number;
        outstanding: number;
    };
}

export default function SuppliersShow({
    supplier,
    purchases,
    payments,
    unpaidPurchases,
    balance,
}: SupplierShowProps) {
    const { t } = useI18n();
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [selectedPurchaseId, setSelectedPurchaseId] = useState('');
    const [amount, setAmount] = useState(
        balance.outstanding > 0 ? String(balance.outstanding) : '',
    );

    const handleSelectPurchase = (purchaseId: string) => {
        setSelectedPurchaseId(purchaseId);
        if (purchaseId) {
            const purchase = unpaidPurchases.find((p) => String(p.id) === purchaseId);
            if (purchase) {
                const due = Math.max(
                    0,
                    Number(purchase.total_price) - Number(purchase.paid_amount),
                );
                setAmount(String(due));
            }
        } else {
            setAmount(balance.outstanding > 0 ? String(balance.outstanding) : '');
        }
    };

    return (
        <>
            <Head title={`${supplier.name} - ${t('suppliers.show.overview')}`} />

            <div className="space-y-6 p-6 lg:p-8">
                <PageHeader
                    title={supplier.name}
                    description={
                        supplier.company_name
                            ? `${supplier.company_name} • ${t('suppliers.show.overview')}`
                            : t('suppliers.show.overview')
                    }
                    icon={IconBuildingStore}
                    breadcrumbs={[
                        { title: t('nav.suppliers'), href: indexSupplierRoute() },
                        { title: supplier.name, href: '#' },
                    ]}
                >
                    <div className="flex items-center gap-2">
                        <Button variant="outline" asChild size="sm">
                            <Link href={indexSupplierRoute.url()}>
                                <IconArrowLeft className="mr-1.5 h-4 w-4" />
                                {t('common.back')}
                            </Link>
                        </Button>

                        <Button variant="outline" asChild size="sm">
                            <Link href={editSupplierRoute({ supplier: supplier.id }).url}>
                                <IconEdit className="mr-1.5 h-4 w-4" />
                                {t('common.edit')}
                            </Link>
                        </Button>

                        <Dialog
                            open={isPaymentModalOpen}
                            onOpenChange={setIsPaymentModalOpen}
                        >
                            <DialogTrigger asChild>
                                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                                    <IconWallet className="mr-1.5 h-4 w-4" />
                                    {t('suppliers.recordPayment')}
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-md">
                                <DialogHeader>
                                    <DialogTitle>
                                        {t('suppliers.show.recordPaymentTitle')}
                                    </DialogTitle>
                                    <DialogDescription>
                                        {t('suppliers.show.recordPaymentDescription')}
                                    </DialogDescription>
                                </DialogHeader>

                                <Form
                                    method="post"
                                    action={
                                        storeSupplierPaymentRoute({
                                            supplier: supplier.id,
                                        }).url
                                    }
                                    onSuccess={() => setIsPaymentModalOpen(false)}
                                    className="space-y-4 pt-2"
                                >
                                    {({ processing, errors }) => (
                                        <>
                                            <div className="space-y-1.5">
                                                <Label htmlFor="medicine_purchase_id" className="text-xs">
                                                    Target Bill / Allocation
                                                </Label>
                                                <select
                                                    id="medicine_purchase_id"
                                                    name="medicine_purchase_id"
                                                    value={selectedPurchaseId}
                                                    onChange={(e) =>
                                                        handleSelectPurchase(e.target.value)
                                                    }
                                                    className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-xs shadow-xs"
                                                >
                                                    <option value="">
                                                        Auto-allocate to oldest unpaid bills (General Credit)
                                                    </option>
                                                    {unpaidPurchases.map((p) => {
                                                        const due = Math.max(
                                                            0,
                                                            Number(p.total_price) -
                                                                Number(p.paid_amount),
                                                        );
                                                        return (
                                                            <option key={p.id} value={p.id}>
                                                                {p.medicine.name} (Due:{' '}
                                                                {formatCurrency(due)}) •{' '}
                                                                {p.invoice_reference ?? `#${p.id}`}
                                                            </option>
                                                        );
                                                    })}
                                                </select>
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label htmlFor="amount" className="text-xs">
                                                    {t('suppliers.show.amount')}{' '}
                                                    <span className="text-destructive">*</span>
                                                </Label>
                                                <Input
                                                    id="amount"
                                                    name="amount"
                                                    type="number"
                                                    step="0.01"
                                                    min="0.01"
                                                    value={amount}
                                                    onChange={(e) => setAmount(e.target.value)}
                                                    required
                                                    className="text-xs font-semibold"
                                                />
                                                {errors.amount && (
                                                    <p className="text-xs text-destructive">
                                                        {errors.amount}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="space-y-1.5">
                                                    <Label
                                                        htmlFor="payment_method"
                                                        className="text-xs"
                                                    >
                                                        {t('suppliers.show.paymentMethod')}
                                                    </Label>
                                                    <select
                                                        id="payment_method"
                                                        name="payment_method"
                                                        defaultValue="cash"
                                                        className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-xs shadow-xs"
                                                    >
                                                        <option value="cash">
                                                            {t('suppliers.show.cash')}
                                                        </option>
                                                        <option value="bank_transfer">
                                                            {t('suppliers.show.bankTransfer')}
                                                        </option>
                                                        <option value="cheque">
                                                            {t('suppliers.show.cheque')}
                                                        </option>
                                                    </select>
                                                </div>

                                                <div className="space-y-1.5">
                                                    <Label
                                                        htmlFor="reference_number"
                                                        className="text-xs"
                                                    >
                                                        {t('suppliers.show.referenceNumber')}
                                                    </Label>
                                                    <Input
                                                        id="reference_number"
                                                        name="reference_number"
                                                        placeholder="Txn ID or cheque #"
                                                        className="text-xs"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label htmlFor="paid_at" className="text-xs">
                                                    {t('suppliers.show.paidAt')}
                                                </Label>
                                                <Input
                                                    id="paid_at"
                                                    name="paid_at"
                                                    type="datetime-local"
                                                    defaultValue={new Date()
                                                        .toISOString()
                                                        .slice(0, 16)}
                                                    className="text-xs"
                                                />
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label htmlFor="notes" className="text-xs">
                                                    {t('suppliers.show.notesLabel')}
                                                </Label>
                                                <Textarea
                                                    id="notes"
                                                    name="notes"
                                                    rows={2}
                                                    placeholder="Remarks or bank details..."
                                                    className="text-xs"
                                                />
                                            </div>

                                            <div className="flex justify-end gap-2 pt-2">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        setIsPaymentModalOpen(false)
                                                    }
                                                >
                                                    {t('suppliers.show.cancel')}
                                                </Button>
                                                <Button
                                                    type="submit"
                                                    size="sm"
                                                    disabled={processing}
                                                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                                                >
                                                    {processing
                                                        ? t('common.loading')
                                                        : t('suppliers.show.submitPayment')}
                                                </Button>
                                            </div>
                                        </>
                                    )}
                                </Form>
                            </DialogContent>
                        </Dialog>
                    </div>
                </PageHeader>

                {/* Balances & Payables Summary Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <StatCard
                        title={t('suppliers.totalPurchased')}
                        value={formatCurrency(balance.total_purchased)}
                        description={`${supplier.purchases_count} purchase bills`}
                        icon={IconFileInvoice}
                        variant="default"
                    />
                    <StatCard
                        title={t('suppliers.totalPaid')}
                        value={formatCurrency(balance.total_paid)}
                        description="Settled cash & bank payments"
                        icon={IconWallet}
                        variant="success"
                    />
                    <StatCard
                        title={t('suppliers.outstandingPayables')}
                        value={formatCurrency(balance.outstanding)}
                        description={
                            balance.outstanding === 0
                                ? 'Account fully settled'
                                : 'Pending liability to supplier'
                        }
                        icon={IconCoin}
                        variant={balance.outstanding > 0 ? 'warning' : 'default'}
                    />
                </div>

                {/* Vendor Contact & Business Card */}
                <Card className="rounded-2xl border-border/60 shadow-card">
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-base font-semibold">
                                {t('suppliers.show.contactDetails')}
                            </CardTitle>
                            <Badge variant={supplier.is_active ? 'default' : 'secondary'}>
                                {supplier.is_active ? t('suppliers.active') : t('suppliers.inactive')}
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
                        <div className="rounded-xl border border-border/40 bg-muted/20 p-3 space-y-1">
                            <span className="text-muted-foreground flex items-center gap-1.5">
                                <IconUser className="h-3.5 w-3.5" />
                                {t('suppliers.contactPerson')}
                            </span>
                            <p className="font-semibold text-foreground">
                                {supplier.contact_person ?? 'Not specified'}
                            </p>
                        </div>

                        <div className="rounded-xl border border-border/40 bg-muted/20 p-3 space-y-1">
                            <span className="text-muted-foreground flex items-center gap-1.5">
                                <IconPhone className="h-3.5 w-3.5" />
                                {t('suppliers.phone')}
                            </span>
                            <p className="font-semibold text-foreground">
                                {supplier.phone ?? 'Not specified'}
                            </p>
                        </div>

                        <div className="rounded-xl border border-border/40 bg-muted/20 p-3 space-y-1">
                            <span className="text-muted-foreground flex items-center gap-1.5">
                                <IconCreditCard className="h-3.5 w-3.5" />
                                {t('suppliers.paymentTerms')}
                            </span>
                            <p className="font-semibold text-foreground">
                                {supplier.payment_terms ?? 'Immediate'}
                            </p>
                        </div>

                        <div className="rounded-xl border border-border/40 bg-muted/20 p-3 space-y-1">
                            <span className="text-muted-foreground flex items-center gap-1.5">
                                <IconReceipt className="h-3.5 w-3.5" />
                                {t('suppliers.show.taxNumber')}
                            </span>
                            <p className="font-semibold text-foreground">
                                {supplier.tax_number ?? 'N/A'}
                            </p>
                        </div>

                        {supplier.address && (
                            <div className="sm:col-span-2 rounded-xl border border-border/40 bg-muted/20 p-3 space-y-1">
                                <span className="text-muted-foreground flex items-center gap-1.5">
                                    <IconMapPin className="h-3.5 w-3.5" />
                                    {t('suppliers.show.address')}
                                </span>
                                <p className="font-medium text-foreground">{supplier.address}</p>
                            </div>
                        )}

                        {supplier.notes && (
                            <div className="sm:col-span-2 rounded-xl border border-border/40 bg-muted/20 p-3 space-y-1">
                                <span className="text-muted-foreground flex items-center gap-1.5">
                                    <IconFileInvoice className="h-3.5 w-3.5" />
                                    {t('suppliers.show.notes')}
                                </span>
                                <p className="font-medium text-foreground">{supplier.notes}</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Purchase Bills Ledger */}
                <Card className="rounded-2xl border-border/60 shadow-card">
                    <CardHeader className="flex flex-row items-center justify-between pb-3">
                        <div>
                            <CardTitle className="text-base font-semibold">
                                {t('suppliers.show.purchaseHistory')}
                            </CardTitle>
                            <CardDescription className="text-xs">
                                Itemized purchases and medicine batches received
                            </CardDescription>
                        </div>
                        <Button variant="outline" size="sm" asChild className="h-8 text-xs">
                            <Link href={createPurchaseRoute.url()}>
                                <IconPlus className="mr-1.5 h-3.5 w-3.5" />
                                Record New Purchase
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent className="p-0">
                        {purchases.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <DataTable>
                                    <DataTableHeader>
                                        <DataTableRow>
                                            <DataTableHead>{t('suppliers.show.purchaseDate')}</DataTableHead>
                                            <DataTableHead>Invoice #</DataTableHead>
                                            <DataTableHead>{t('suppliers.show.medicine')}</DataTableHead>
                                            <DataTableHead>{t('suppliers.show.quantity')}</DataTableHead>
                                            <DataTableHead>{t('suppliers.show.unitPrice')}</DataTableHead>
                                            <DataTableHead>{t('suppliers.show.totalPrice')}</DataTableHead>
                                            <DataTableHead>{t('suppliers.show.paidAmount')}</DataTableHead>
                                            <DataTableHead>{t('suppliers.show.paymentStatus')}</DataTableHead>
                                        </DataTableRow>
                                    </DataTableHeader>
                                    <DataTableBody>
                                        {purchases.data.map((p) => {
                                            const total = Number(p.total_price) || 0;
                                            const paid = Number(p.paid_amount) || 0;
                                            return (
                                                <DataTableRow key={p.id}>
                                                    <DataTableCell className="text-xs text-muted-foreground">
                                                        {new Date(p.purchased_at).toLocaleDateString()}
                                                    </DataTableCell>
                                                    <DataTableCell className="text-xs font-semibold text-foreground">
                                                        {p.invoice_reference ?? `#${p.id}`}
                                                    </DataTableCell>
                                                    <DataTableCell className="text-xs font-medium text-foreground">
                                                        {p.medicine.name}
                                                    </DataTableCell>
                                                    <DataTableCell className="text-xs">
                                                        {p.quantity} {p.medicine.unit}
                                                    </DataTableCell>
                                                    <DataTableCell className="text-xs">
                                                        {formatCurrency(Number(p.unit_price))}
                                                    </DataTableCell>
                                                    <DataTableCell className="text-xs font-semibold text-foreground">
                                                        {formatCurrency(total)}
                                                    </DataTableCell>
                                                    <DataTableCell className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                                        {formatCurrency(paid)}
                                                    </DataTableCell>
                                                    <DataTableCell>
                                                        <StatusBadge status={p.payment_status} />
                                                    </DataTableCell>
                                                </DataTableRow>
                                            );
                                        })}
                                    </DataTableBody>
                                </DataTable>
                            </div>
                        ) : (
                            <p className="py-8 text-center text-xs text-muted-foreground">
                                {t('suppliers.show.noPurchases')}
                            </p>
                        )}
                    </CardContent>
                </Card>

                {/* Payment Settlements Table */}
                <Card className="rounded-2xl border-border/60 shadow-card">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base font-semibold">
                            {t('suppliers.show.paymentHistory')}
                        </CardTitle>
                        <CardDescription className="text-xs">
                            Cash, cheque, and bank disbursements recorded
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {payments.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <DataTable>
                                    <DataTableHeader>
                                        <DataTableRow>
                                            <DataTableHead>{t('suppliers.show.paidAt')}</DataTableHead>
                                            <DataTableHead>{t('suppliers.show.amount')}</DataTableHead>
                                            <DataTableHead>{t('suppliers.show.paymentMethod')}</DataTableHead>
                                            <DataTableHead>{t('suppliers.show.referenceNumber')}</DataTableHead>
                                            <DataTableHead>Target Bill</DataTableHead>
                                            <DataTableHead>{t('suppliers.show.recordedBy')}</DataTableHead>
                                            <DataTableHead>{t('suppliers.show.notes')}</DataTableHead>
                                        </DataTableRow>
                                    </DataTableHeader>
                                    <DataTableBody>
                                        {payments.data.map((pmt) => (
                                            <DataTableRow key={pmt.id}>
                                                <DataTableCell className="text-xs text-muted-foreground">
                                                    {new Date(pmt.paid_at).toLocaleString()}
                                                </DataTableCell>
                                                <DataTableCell className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                                    {formatCurrency(Number(pmt.amount))}
                                                </DataTableCell>
                                                <DataTableCell>
                                                    <Badge variant="outline" className="text-[11px] capitalize">
                                                        {pmt.payment_method.replace('_', ' ')}
                                                    </Badge>
                                                </DataTableCell>
                                                <DataTableCell className="text-xs text-muted-foreground">
                                                    {pmt.reference_number ?? '—'}
                                                </DataTableCell>
                                                <DataTableCell className="text-xs">
                                                    {pmt.medicine_purchase?.invoice_reference ? (
                                                        <span className="font-medium text-foreground">
                                                            {pmt.medicine_purchase.invoice_reference}
                                                        </span>
                                                    ) : (
                                                        <span className="text-muted-foreground">
                                                            General Account
                                                        </span>
                                                    )}
                                                </DataTableCell>
                                                <DataTableCell className="text-xs text-muted-foreground">
                                                    {pmt.recorder?.name ?? 'System'}
                                                </DataTableCell>
                                                <DataTableCell className="text-xs text-muted-foreground">
                                                    {pmt.notes ?? '—'}
                                                </DataTableCell>
                                            </DataTableRow>
                                        ))}
                                    </DataTableBody>
                                </DataTable>
                            </div>
                        ) : (
                            <p className="py-8 text-center text-xs text-muted-foreground">
                                {t('suppliers.show.noPayments')}
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
