import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    index as indexInventoryRoute,
    update as updateInventoryRoute,
} from '@/routes/inventory';

interface Family {
    id: number;
    name: string;
}

interface Medicine {
    id: number;
    name: string;
    code: string | null;
    page_number: string | null;
    manufacturing_date: string | null;
    expiration_date: string | null;
    category: string | null;
    medicine_family_id: number | null;
    family: { id: number; name: string } | null;
    type: string | null;
    company: string | null;
    dosage: string | null;
    unit: string;
    stock_quantity: number;
    reorder_level: number;
    purchase_price: number;
    sale_price: number;
}

interface TypeOption {
    value: string;
    label: string;
}

interface Props {
    medicine: Medicine;
    families: Family[];
    types: TypeOption[];
}

export default function InventoryEdit({
    medicine,
    families,
    types,
}: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: medicine.name,
        code: medicine.code ?? '',
        page_number: medicine.page_number ?? '',
        manufacturing_date: medicine.manufacturing_date ? medicine.manufacturing_date.split('T')[0] : '',
        expiration_date: medicine.expiration_date ? medicine.expiration_date.split('T')[0] : '',
        category: medicine.category ?? '',
        medicine_family_id: String(medicine.medicine_family_id ?? ''),
        type: medicine.type ?? '',
        company: medicine.company ?? '',
        dosage: medicine.dosage ?? '',
        unit: medicine.unit,
        stock_quantity: String(medicine.stock_quantity),
        reorder_level: String(medicine.reorder_level),
        purchase_price: String(medicine.purchase_price),
        sale_price: String(medicine.sale_price),
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        put(updateInventoryRoute.url(medicine.id));
    }

    return (
        <div className="space-y-6 p-4 sm:p-6 lg:p-8">
            <Head title={`Edit ${medicine.name}`} />
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Edit Medicine
                        </h1>
                        <p className="text-muted-foreground">
                            Update medicine details and pricing.
                        </p>
                    </div>
                    <Button size="sm" variant="outline" asChild>
                        <Link href={indexInventoryRoute.url()}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Inventory
                        </Link>
                    </Button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="mx-auto w-full max-w-3xl"
                >
                    <Card>
                        <CardHeader>
                            <CardTitle>Medicine Details</CardTitle>
                            <CardDescription>
                                Update the medicine information, family, type
                                and pricing.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="name">Name</Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    required
                                />
                                {errors.name && (
                                    <p className="text-sm text-red-600">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="code">Code</Label>
                                <Input
                                    id="code"
                                    value={data.code}
                                    onChange={(e) =>
                                        setData('code', e.target.value)
                                    }
                                />
                                {errors.code && (
                                    <p className="text-sm text-red-600">
                                        {errors.code}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="page_number">Page Number</Label>
                                <Input
                                    id="page_number"
                                    value={data.page_number}
                                    onChange={(e) =>
                                        setData('page_number', e.target.value)
                                    }
                                    placeholder="e.g. p. 42"
                                />
                                {errors.page_number && (
                                    <p className="text-sm text-red-600">
                                        {errors.page_number}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="manufacturing_date">
                                    Manufacturing Date
                                </Label>
                                <Input
                                    id="manufacturing_date"
                                    type="date"
                                    value={data.manufacturing_date}
                                    onChange={(e) =>
                                        setData(
                                            'manufacturing_date',
                                            e.target.value,
                                        )
                                    }
                                />
                                {errors.manufacturing_date && (
                                    <p className="text-sm text-red-600">
                                        {errors.manufacturing_date}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="expiration_date">
                                    Expiration Date
                                </Label>
                                <Input
                                    id="expiration_date"
                                    type="date"
                                    value={data.expiration_date}
                                    onChange={(e) =>
                                        setData(
                                            'expiration_date',
                                            e.target.value,
                                        )
                                    }
                                />
                                {errors.expiration_date && (
                                    <p className="text-sm text-red-600">
                                        {errors.expiration_date}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="category">Category</Label>
                                <Input
                                    id="category"
                                    value={data.category}
                                    onChange={(e) =>
                                        setData('category', e.target.value)
                                    }
                                />
                                {errors.category && (
                                    <p className="text-sm text-red-600">
                                        {errors.category}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="medicine_family_id">
                                    Family *
                                </Label>
                                <Select
                                    value={data.medicine_family_id}
                                    onValueChange={(value) =>
                                        setData('medicine_family_id', value)
                                    }
                                >
                                    <SelectTrigger id="medicine_family_id">
                                        <SelectValue placeholder="Select family" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {families.map((family) => (
                                            <SelectItem
                                                key={family.id}
                                                value={String(family.id)}
                                            >
                                                {family.name.toUpperCase()}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.medicine_family_id && (
                                    <p className="text-sm text-red-600">
                                        {errors.medicine_family_id}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="type">Type *</Label>
                                <Select
                                    value={data.type}
                                    onValueChange={(value) =>
                                        setData('type', value)
                                    }
                                >
                                    <SelectTrigger id="type">
                                        <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {types.map((type) => (
                                            <SelectItem
                                                key={type.value}
                                                value={type.value}
                                            >
                                                {type.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.type && (
                                    <p className="text-sm text-red-600">
                                        {errors.type}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="company">Company</Label>
                                <Input
                                    id="company"
                                    value={data.company}
                                    onChange={(e) =>
                                        setData('company', e.target.value)
                                    }
                                    placeholder="e.g. GIT"
                                />
                                {errors.company && (
                                    <p className="text-sm text-red-600">
                                        {errors.company}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="dosage">Dosage</Label>
                                <Input
                                    id="dosage"
                                    value={data.dosage}
                                    onChange={(e) =>
                                        setData('dosage', e.target.value)
                                    }
                                    placeholder="e.g. 1g / 500mg"
                                />
                                {errors.dosage && (
                                    <p className="text-sm text-red-600">
                                        {errors.dosage}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="unit">Unit *</Label>
                                <Input
                                    id="unit"
                                    value={data.unit}
                                    onChange={(e) =>
                                        setData('unit', e.target.value)
                                    }
                                    placeholder="e.g. box, strip, bottle"
                                    required
                                />
                                {errors.unit && (
                                    <p className="text-sm text-red-600">
                                        {errors.unit}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="stock_quantity">Stock</Label>
                                <Input
                                    id="stock_quantity"
                                    type="number"
                                    min="0"
                                    value={data.stock_quantity}
                                    onChange={(e) =>
                                        setData(
                                            'stock_quantity',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                {errors.stock_quantity && (
                                    <p className="text-sm text-red-600">
                                        {errors.stock_quantity}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="reorder_level">
                                    Reorder Level
                                </Label>
                                <Input
                                    id="reorder_level"
                                    type="number"
                                    min="0"
                                    value={data.reorder_level}
                                    onChange={(e) =>
                                        setData('reorder_level', e.target.value)
                                    }
                                    required
                                />
                                {errors.reorder_level && (
                                    <p className="text-sm text-red-600">
                                        {errors.reorder_level}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="purchase_price">
                                    Purchase Price
                                </Label>
                                <Input
                                    id="purchase_price"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={data.purchase_price}
                                    onChange={(e) =>
                                        setData(
                                            'purchase_price',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                {errors.purchase_price && (
                                    <p className="text-sm text-red-600">
                                        {errors.purchase_price}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="sale_price">Sale Price</Label>
                                <Input
                                    id="sale_price"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={data.sale_price}
                                    onChange={(e) =>
                                        setData('sale_price', e.target.value)
                                    }
                                    required
                                />
                                {errors.sale_price && (
                                    <p className="text-sm text-red-600">
                                        {errors.sale_price}
                                    </p>
                                )}
                            </div>

                            <div className="sm:col-span-2">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full sm:w-auto"
                                >
                                    Update Medicine
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </div>
    );
}
