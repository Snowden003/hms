import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { useCallback, useEffect } from 'react';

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
    store as storeInventoryRoute,
} from '@/routes/inventory';
import {
    index as indexFamilyRoute,
} from '@/routes/medicine-families';

interface FamilyOption {
    id: number;
    name: string;
}

interface TypeOption {
    value: string;
    label: string;
}

interface Props {
    families: FamilyOption[];
    types: TypeOption[];
}

export default function InventoryCreate({ families, types }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        code: '',
        category: '',
        medicine_family_id: '',
        type: '',
        company: '',
        dosage: '',
        unit: '',
        stock_quantity: '0',
        reorder_level: '10',
        purchase_price: '',
        sale_price: '',
        purchase_quantity: '',
        purchased_at: '',
    });

    const generateCode = useCallback((): string => {
        const prefix = data.name
            ? data.name
                  .split(/\s+/)
                  .map((word) => word.charAt(0).toUpperCase())
                  .join('')
                  .slice(0, 3)
            : 'MED';
        const suffix = Math.floor(1000 + Math.random() * 9000);

        return `${prefix}-${suffix}`;
    }, [data.name]);

    useEffect(() => {
        if (!data.code) {
            setData('code', generateCode());
        }
    }, [data.code, generateCode, setData]);

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post(storeInventoryRoute.url());
    }

    return (
        <>
            <Head title="Add Medicine" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Add Medicine
                        </h1>
                        <p className="text-muted-foreground">
                            Register a new medicine, record its first purchase,
                            and add it to the warehouse.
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
                                Enter the medicine information, family, type,
                                dosage and pricing.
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
                                    placeholder="e.g. Paracetamol"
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
                                <div className="flex gap-2">
                                    <Input
                                        id="code"
                                        value={data.code}
                                        onChange={(e) =>
                                            setData('code', e.target.value)
                                        }
                                        readOnly
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() =>
                                            setData('code', generateCode())
                                        }
                                        title="Generate new code"
                                    >
                                        <RefreshCw className="h-4 w-4" />
                                    </Button>
                                </div>
                                {errors.code && (
                                    <p className="text-sm text-red-600">
                                        {errors.code}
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
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="medicine_family_id">
                                        Family *
                                    </Label>
                                    <Link
                                        href={indexFamilyRoute.url()}
                                        className="text-xs text-primary hover:underline"
                                    >
                                        Manage families
                                    </Link>
                                </div>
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
                                <Label htmlFor="company">Company *</Label>
                                <Input
                                    id="company"
                                    value={data.company}
                                    onChange={(e) =>
                                        setData('company', e.target.value)
                                    }
                                    placeholder="e.g. GIT"
                                    required
                                />
                                {errors.company && (
                                    <p className="text-sm text-red-600">
                                        {errors.company}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="dosage">Dosage *</Label>
                                <Input
                                    id="dosage"
                                    value={data.dosage}
                                    onChange={(e) =>
                                        setData('dosage', e.target.value)
                                    }
                                    placeholder="e.g. 1g / 500mg"
                                    required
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
                                <Label htmlFor="reorder_level">
                                    Low Stock Warning *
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
                                    Purchase Price *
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
                                <Label htmlFor="sale_price">Sale Price *</Label>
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

                            <div className="grid gap-2">
                                <Label htmlFor="purchase_quantity">
                                    Purchase Quantity *
                                </Label>
                                <Input
                                    id="purchase_quantity"
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    value={data.purchase_quantity}
                                    onChange={(e) =>
                                        setData(
                                            'purchase_quantity',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Initial stock purchase amount"
                                    required
                                />
                                {errors.purchase_quantity && (
                                    <p className="text-sm text-red-600">
                                        {errors.purchase_quantity}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="purchased_at">
                                    Purchase Date
                                </Label>
                                <Input
                                    id="purchased_at"
                                    type="date"
                                    value={data.purchased_at}
                                    onChange={(e) =>
                                        setData(
                                            'purchased_at',
                                            e.target.value,
                                        )
                                    }
                                />
                                {errors.purchased_at && (
                                    <p className="text-sm text-red-600">
                                        {errors.purchased_at}
                                    </p>
                                )}
                            </div>

                            <Input
                                id="stock_quantity"
                                type="hidden"
                                value={data.stock_quantity}
                            />

                            <div className="sm:col-span-2">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full sm:w-auto"
                                >
                                    Save Medicine & Record Purchase
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </>
    );
}
