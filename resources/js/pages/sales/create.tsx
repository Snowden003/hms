import { MedicineSearchInput, SearchableMedicine } from '@/components/medicine-search-input';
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
import { index as indexSaleRoute, store as storeSaleRoute } from '@/routes/over-the-counter-sales';
import { Head, Link, useForm } from '@inertiajs/react';
import { IconArrowLeft, IconPlus, IconShoppingCart, IconTrash } from '@tabler/icons-react';
import React from 'react';

interface Medicine extends SearchableMedicine {
    unit_price: string;
}

interface Props {
    medicines: Medicine[];
}

interface SaleItemInput {
    medicine: Medicine | null;
    quantity: string;
}

export default function SalesCreate({ medicines }: Props) {
    const { data, setData, post, processing, errors, transform } = useForm({
        customer_name: '',
        customer_phone: '',
        items: [{ medicine: null, quantity: '' }] as SaleItemInput[],
    });

    const addItem = () => {
        setData('items', [...data.items, { medicine: null, quantity: '' }]);
    };

    const removeItem = (index: number) => {
        setData('items', data.items.filter((_, i) => i !== index));
    };

    const updateItem = (index: number, field: keyof SaleItemInput, value: any) => {
        const newItems = [...data.items];
        newItems[index] = { ...newItems[index], [field]: value };
        setData('items', newItems);
    };

    const total = data.items.reduce((sum, item) => {
        const price = item.medicine ? parseFloat(item.medicine.unit_price) : 0;
        const qty = parseFloat(item.quantity) || 0;

        return sum + price * qty;
    }, 0);

    const finalSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        transform((currentData) => ({
            ...currentData,
            items: currentData.items.map((item) => ({
                medicine_id: item.medicine?.id,
                quantity: item.quantity,
            })),
        }));

        post(storeSaleRoute.url());
    };

    return (
        <>
            <Head title="New Sale" />

            <div className="space-y-6 p-6 lg:p-8">
                <PageHeader
                    title="New Sale"
                    description="Sell medicine over the counter or record an external prescription."
                    icon={IconShoppingCart}
                    breadcrumbs={[
                        { title: 'Sales', href: indexSaleRoute() },
                        { title: 'New', href: '#' },
                    ]}
                >
                    <Button variant="outline" asChild size="sm">
                        <Link href={indexSaleRoute.url()}>
                            <IconArrowLeft className="mr-1.5 h-4 w-4" />
                            Back
                        </Link>
                    </Button>
                </PageHeader>

                <form onSubmit={finalSubmit} className="mx-auto max-w-3xl space-y-6">
                    <Card className="rounded-2xl border-border/60 shadow-card">
                        <CardHeader>
                            <CardTitle className="text-base font-semibold">
                                Customer Information
                            </CardTitle>
                            <CardDescription className="text-xs">
                                Enter the customer details for this sale.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="customer_name" className="text-xs font-medium">
                                    Customer Name <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="customer_name"
                                    value={data.customer_name}
                                    onChange={(e) => setData('customer_name', e.target.value)}
                                    placeholder="e.g. John Doe"
                                    required
                                    className="text-xs"
                                />
                                {errors.customer_name && (
                                    <p className="text-xs text-destructive">{errors.customer_name}</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="customer_phone" className="text-xs font-medium">
                                    Customer Phone
                                </Label>
                                <Input
                                    id="customer_phone"
                                    value={data.customer_phone}
                                    onChange={(e) => setData('customer_phone', e.target.value)}
                                    placeholder="+93 700 000 000"
                                    className="text-xs"
                                />
                                {errors.customer_phone && (
                                    <p className="text-xs text-destructive">{errors.customer_phone}</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-2xl border-border/60 shadow-card">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0">
                            <div>
                                <CardTitle className="text-base font-semibold">
                                    Medicines
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Add medicines to the sale.
                                </CardDescription>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={addItem}
                                className="h-8 px-3 text-xs"
                            >
                                <IconPlus className="mr-1.5 h-3.5 w-3.5" />
                                Add Item
                            </Button>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {errors.items && (
                                <p className="text-xs text-destructive font-medium">{errors.items}</p>
                            )}

                            <div className="space-y-3">
                                {data.items.map((item, index) => (
                                    <div
                                        key={index}
                                        className="relative rounded-xl border border-border/60 bg-muted/20 p-4 transition-all hover:border-primary/20"
                                    >
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
                                            <div className="space-y-1.5 sm:col-span-6">
                                                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                                    Select Medicine
                                                </Label>
                                                <MedicineSearchInput
                                                    medicines={medicines}
                                                    selected={item.medicine}
                                                    onSelect={(medicine) => updateItem(index, 'medicine', medicine)}
                                                    placeholder="Search by name or code..."
                                                    className="text-xs"
                                                />
                                                {errors[`items.${index}.medicine_id`] && (
                                                    <p className="text-[10px] text-destructive">
                                                        {errors[`items.${index}.medicine_id`]}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="space-y-1.5 sm:col-span-3">
                                                <Label
                                                    htmlFor={`quantity_${index}`}
                                                    className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
                                                >
                                                    Quantity
                                                </Label>
                                                <Input
                                                    id={`quantity_${index}`}
                                                    type="number"
                                                    step="0.01"
                                                    min="0.01"
                                                    value={item.quantity}
                                                    onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                                                    required
                                                    placeholder="0.00"
                                                    className="text-xs"
                                                />
                                                {errors[`items.${index}.quantity`] && (
                                                    <p className="text-[10px] text-destructive">
                                                        {errors[`items.${index}.quantity`]}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="space-y-1.5 sm:col-span-2">
                                                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                                    Line Total
                                                </Label>
                                                <div className="flex h-9 items-center rounded-md border border-input bg-background/50 px-3 text-xs font-medium">
                                                    {item.medicine && item.quantity
                                                        ? formatCurrency(
                                                              parseFloat(item.medicine.unit_price) *
                                                                  parseFloat(item.quantity),
                                                          )
                                                        : '—'}
                                                </div>
                                            </div>

                                            <div className="flex justify-end sm:col-span-1">
                                                {data.items.length > 1 && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-9 w-9 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                                                        onClick={() => removeItem(index)}
                                                    >
                                                        <IconTrash className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-6 flex flex-col items-end gap-2 border-t border-border/60 pt-4">
                                <div className="flex items-center gap-4">
                                    <span className="text-sm font-medium text-muted-foreground">
                                        Total Amount:
                                    </span>
                                    <span className="text-2xl font-bold tracking-tight text-primary">
                                        {formatCurrency(total)}
                                    </span>
                                </div>
                                <p className="text-[10px] text-muted-foreground italic">
                                    * Prices include all applicable taxes.
                                </p>
                            </div>

                            <div className="flex items-center justify-end pt-2">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    size="lg"
                                    className="w-full sm:w-auto"
                                >
                                    {processing ? 'Completing Sale...' : 'Complete Sale'}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </>
    );
}