import { Form, Head, Link } from '@inertiajs/react';
import { IconArrowLeft, IconBuildingStore } from '@tabler/icons-react';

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
import { Textarea } from '@/components/ui/textarea';
import { useI18n } from '@/i18n';
import { index as indexSupplierRoute } from '@/routes/suppliers';

export default function SuppliersCreate() {
    const { t } = useI18n();

    return (
        <>
            <Head title={t('suppliers.create.title')} />

            <div className="space-y-6 p-6 lg:p-8">
                <PageHeader
                    title={t('suppliers.create.title')}
                    description={t('suppliers.create.description')}
                    icon={IconBuildingStore}
                    breadcrumbs={[
                        { title: t('nav.suppliers'), href: indexSupplierRoute() },
                        { title: t('suppliers.create.title'), href: '#' },
                    ]}
                >
                    <Button variant="outline" asChild size="sm">
                        <Link href={indexSupplierRoute.url()}>
                            <IconArrowLeft className="mr-1.5 h-4 w-4" />
                            {t('common.back')}
                        </Link>
                    </Button>
                </PageHeader>

                <Form method="post" action="/suppliers" className="mx-auto max-w-2xl">
                    {({ processing, errors }) => (
                        <Card className="rounded-2xl border-border/60 shadow-card">
                            <CardHeader>
                                <CardTitle className="text-base font-semibold">
                                    {t('suppliers.create.title')}
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    {t('suppliers.create.description')}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-5">
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="name" className="text-xs">
                                            {t('suppliers.create.name')} <span className="text-destructive">*</span>
                                        </Label>
                                        <Input
                                            id="name"
                                            name="name"
                                            placeholder="e.g. Ariana Pharma Ltd"
                                            required
                                            className="text-xs"
                                        />
                                        {errors.name && (
                                            <p className="text-xs text-destructive">{errors.name}</p>
                                        )}
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="company_name" className="text-xs">
                                            {t('suppliers.create.companyName')}
                                        </Label>
                                        <Input
                                            id="company_name"
                                            name="company_name"
                                            placeholder="Legal entity or brand"
                                            className="text-xs"
                                        />
                                        {errors.company_name && (
                                            <p className="text-xs text-destructive">{errors.company_name}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="contact_person" className="text-xs">
                                            {t('suppliers.create.contactPerson')}
                                        </Label>
                                        <Input
                                            id="contact_person"
                                            name="contact_person"
                                            placeholder="Representative or sales agent"
                                            className="text-xs"
                                        />
                                        {errors.contact_person && (
                                            <p className="text-xs text-destructive">{errors.contact_person}</p>
                                        )}
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="phone" className="text-xs">
                                            {t('suppliers.create.phone')}
                                        </Label>
                                        <Input
                                            id="phone"
                                            name="phone"
                                            placeholder="+93 700 000 000"
                                            className="text-xs"
                                        />
                                        {errors.phone && (
                                            <p className="text-xs text-destructive">{errors.phone}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="email" className="text-xs">
                                            {t('suppliers.create.email')}
                                        </Label>
                                        <Input
                                            id="email"
                                            name="email"
                                            type="email"
                                            placeholder="sales@supplier.com"
                                            className="text-xs"
                                        />
                                        {errors.email && (
                                            <p className="text-xs text-destructive">{errors.email}</p>
                                        )}
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="payment_terms" className="text-xs">
                                            {t('suppliers.create.paymentTerms')}
                                        </Label>
                                        <Input
                                            id="payment_terms"
                                            name="payment_terms"
                                            defaultValue="Immediate"
                                            placeholder="e.g. Net 30, Immediate, Net 15"
                                            className="text-xs"
                                        />
                                        {errors.payment_terms && (
                                            <p className="text-xs text-destructive">{errors.payment_terms}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="tax_number" className="text-xs">
                                        {t('suppliers.create.taxNumber')}
                                    </Label>
                                    <Input
                                        id="tax_number"
                                        name="tax_number"
                                        placeholder="TIN or trade license number"
                                        className="text-xs"
                                    />
                                    {errors.tax_number && (
                                        <p className="text-xs text-destructive">{errors.tax_number}</p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="address" className="text-xs">
                                        {t('suppliers.create.address')}
                                    </Label>
                                    <Textarea
                                        id="address"
                                        name="address"
                                        rows={2}
                                        placeholder="City, Street, Warehouse location"
                                        className="text-xs"
                                    />
                                    {errors.address && (
                                        <p className="text-xs text-destructive">{errors.address}</p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="notes" className="text-xs">
                                        {t('suppliers.create.notes')}
                                    </Label>
                                    <Textarea
                                        id="notes"
                                        name="notes"
                                        rows={3}
                                        placeholder="Delivery terms, bank account details, or specific agreements"
                                        className="text-xs"
                                    />
                                    {errors.notes && (
                                        <p className="text-xs text-destructive">{errors.notes}</p>
                                    )}
                                </div>

                                <div className="flex items-center justify-end gap-3 pt-3">
                                    <Button variant="outline" asChild size="sm">
                                        <Link href={indexSupplierRoute.url()}>
                                            {t('suppliers.create.cancel')}
                                        </Link>
                                    </Button>
                                    <Button type="submit" size="sm" disabled={processing}>
                                        {processing ? t('common.loading') : t('suppliers.create.submit')}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </Form>
            </div>
        </>
    );
}
