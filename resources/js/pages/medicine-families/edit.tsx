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
    index as indexFamilyRoute,
    update as updateFamilyRoute,
} from '@/routes/medicine-families';

interface Family {
    id: number;
    name: string;
}

interface Props {
    family: Family;
}

export default function MedicineFamilyEdit({ family }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: family.name,
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        put(updateFamilyRoute.url(family.id));
    }

    return (
        <>
            <Head title={`Edit ${family.name}`} />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Edit Medicine Family
                        </h1>
                        <p className="text-muted-foreground">
                            Update the medicine family name.
                        </p>
                    </div>
                    <Button size="sm" variant="outline" asChild>
                        <Link href={indexFamilyRoute.url()}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Families
                        </Link>
                    </Button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="mx-auto w-full max-w-xl"
                >
                    <Card>
                        <CardHeader>
                            <CardTitle>Family Details</CardTitle>
                            <CardDescription>
                                Update the name of the medicine family.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Family Name</Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    placeholder="e.g. CEFTRIAXONE"
                                    required
                                />
                                {errors.name && (
                                    <p className="text-sm text-red-600">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full sm:w-auto"
                                >
                                    Update Family
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </>
    );
}

MedicineFamilyEdit.layout = {
    breadcrumbs: [
        {
            title: 'Medicine Families',
            href: indexFamilyRoute(),
        },
        {
            title: 'Edit',
            href: '#',
        },
    ],
};
