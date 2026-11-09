import { Head, Link, router } from '@inertiajs/react';
import {
    IconPencil,
    IconPlus,
    IconSearch,
    IconTag,
    IconTrash,
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';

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
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
import {
    create as createFamilyRoute,
    destroy as destroyFamilyRoute,
    edit as editFamilyRoute,
    index as indexFamilyRoute,
} from '@/routes/medicine-families';

interface Family {
    id: number;
    name: string;
}

interface Props {
    families: {
        data: Family[];
        links: { url: string | null; label: string; active: boolean }[];
        next_page_url: string | null;
        prev_page_url: string | null;
    };
    filters: {
        search: string | null;
    };
}

export default function MedicineFamiliesIndex({ families, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');

    useEffect(() => {
        const timeout = setTimeout(() => {
            router.get(
                indexFamilyRoute.url(),
                { search: search || undefined },
                { preserveState: true, replace: true },
            );
        }, 300);

        return () => clearTimeout(timeout);
    }, [search]);

    function deleteFamily(id: number) {
        if (!confirm('Are you sure you want to delete this medicine family?')) {
            return;
        }

        router.delete(destroyFamilyRoute.url(id));
    }

    return (
        <>
            <Head title="Medicine Families" />

            <PageHeader
                title="Medicine Families"
                description="Manage medicine families before registering medicines."
                icon={IconTag}
                breadcrumbs={[
                    { title: 'Medicine Families', href: indexFamilyRoute() },
                ]}
            >
                <Button asChild>
                    <Link href={createFamilyRoute.url()}>
                        <IconPlus className="mr-2 h-4 w-4" />
                        Add Family
                    </Link>
                </Button>
            </PageHeader>

            <Card>
                <CardHeader>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle>Families</CardTitle>
                            <CardDescription>
                                {families.data.length} family
                                {families.data.length !== 1 ? 'ies' : 'y'} registered.
                            </CardDescription>
                        </div>
                        <div className="relative w-full sm:w-72">
                            <IconSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Search families..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {families.data.length === 0 ? (
                        <EmptyState
                            icon={IconTag}
                            title="No families found"
                            description="Add your first medicine family."
                            action={{
                                label: 'Add Family',
                                href: createFamilyRoute.url(),
                            }}
                            className="rounded-none border-0 shadow-none"
                        />
                    ) : (
                        <DataTable className="rounded-none border-0 shadow-none">
                            <DataTableHeader>
                                <DataTableRow>
                                    <DataTableHead>Name</DataTableHead>
                                    <DataTableHead className="text-right">
                                        Actions
                                    </DataTableHead>
                                </DataTableRow>
                            </DataTableHeader>
                            <DataTableBody>
                                {families.data.map((family) => (
                                    <DataTableRow key={family.id}>
                                        <DataTableCell className="font-medium uppercase">
                                            {family.name}
                                        </DataTableCell>
                                        <DataTableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    size="icon"
                                                    variant="outline"
                                                    className="h-8 w-8"
                                                    asChild
                                                >
                                                    <Link
                                                        href={editFamilyRoute.url(
                                                            family.id,
                                                        )}
                                                    >
                                                        <IconPencil className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                                <Button
                                                    size="icon"
                                                    variant="destructive"
                                                    className="h-8 w-8"
                                                    onClick={() =>
                                                        deleteFamily(family.id)
                                                    }
                                                >
                                                    <IconTrash className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </DataTableCell>
                                    </DataTableRow>
                                ))}
                            </DataTableBody>
                        </DataTable>
                    )}
                </CardContent>
            </Card>
        </>
    );
}

MedicineFamiliesIndex.layout = {
    breadcrumbs: [
        {
            title: 'Medicine Families',
            href: indexFamilyRoute(),
        },
    ],
};
