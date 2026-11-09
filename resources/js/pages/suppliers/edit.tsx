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
import {
    index as indexSupplierRoute,
    show as showSupplierRoute,
    update as updateSupplierRoute,
} from '@/routes/suppliers';

interface SupplierProps {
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
    };
}

export default function SuppliersEdit({ supplier }: SupplierProps) {
    const { t } = useI18n();

    return (
        <>
            <Head title={`${t('suppliers.edit.title')} - ${supplier.name}`} />

            <div className="space-y-6 p-6 lg:p-8">
                <PageHeader
                    title={`${t('suppliers.edit.title')}: ${supplier.name}`}
                    description={t('suppliers.edit.description')}
                    icon={IconBuildingStore}
                    breadcrumbs={[
                        { title: t('nav.suppliers'), href: indexSupplierRoute() },
                        {
                            title: supplier.name,
                            href: showSupplierRoute({ supplier: supplier.id }),
                        },
                        { title: t('suppliers.edit.title'), href: '#' },
                    ]}
                >
                    <Button variant="outline" asChild size="sm">
                        <Link href={showSupplierRoute({ supplier: supplier.id }).url}>
                            <IconArrowLeft className="mr-1.5 h-4 w-4" />
                            {t('common.back')}
                        </Link>
                    </Button>
                </PageHeader>

                <Form
                    method="post"
                    action={updateSupplierRoute({ supplier: supplier.id }).url}
                    className="mx-auto max-w-2xl"
                >
                    {({ processing, errors }) => (
                        <Card className="rounded-2xl border-border/60 shadow-card">
                            <input type="hidden" name="_method" value="PUT" />
                            <CardHeader>
                                <CardTitle className="text-base font-semibold">
                                    {t('suppliers.edit.title')}
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    {t('suppliers.edit.description')}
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
                                            defaultValue={supplier.name}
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
                                            defaultValue={supplier.company_name ?? ''}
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
                                            defaultValue={supplier.contact_person ?? ''}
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
                                            defaultValue={supplier.phone ?? ''}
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
                                            defaultValue={supplier.email ?? ''}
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
                                            defaultValue={supplier.payment_terms ?? 'Immediate'}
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
                                        defaultValue={supplier.tax_number ?? ''}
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
                                        defaultValue={supplier.address ?? ''}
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
                                        defaultValue={supplier.notes ?? ''}
                                        className="text-xs"
                                    />
                                    {errors.notes && (
                                        <p className="text-xs text-destructive">{errors.notes}</p>
                                    )}
                                </div>

                                <div className="flex items-center gap-2 pt-1">
                                    <input
                                        type="checkbox"
                                        id="is_active"
                                        name="is_active"
                                        value="1"
                                        defaultChecked={supplier.is_active}
                                        className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                                    />
                                    <Label htmlFor="is_active" className="text-xs">
                                        {t('suppliers.create.isActive')}
                                    </Label>
                                </div>

                                <div className="flex items-center justify-end gap-3 pt-3">
                                    <Button variant="outline" asChild size="sm">
                                        <Link href={showSupplierRoute({ supplier: supplier.id }).url}>
                                            {t('suppliers.edit.cancel')}
                                        </Link>
                                    </Button>
                                    <Button type="submit" size="sm" disabled={processing}>
                                        {processing ? t('common.loading') : t('suppliers.edit.submit')}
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
