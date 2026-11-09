import { Head, Link } from '@inertiajs/react';
import {
    IconCalendarEvent,
    IconFilter,
    IconPlus,
    IconSearch,
} from '@tabler/icons-react';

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
import { StatusBadge } from '@/components/ui/status-badge';
import { useI18n } from '@/i18n';
import { index as visitsRoute } from '@/routes/visits';

interface Visit {
    id: number;
    status: string;
    complaint: string;
    patient: { full_name: string };
    doctor: { name: string } | null;
}

interface Props {
    visits: {
        data: Visit[];
        next_page_url: string | null;
        prev_page_url: string | null;
    };
    filters: { search?: string; status?: string };
}

export default function VisitsIndex({ visits: visitList, filters }: Props) {
    const { t } = useI18n();

    return (
        <>
            <Head title={t('visits.title')} />

            <PageHeader
                title={t('visits.title')}
                description={t('visits.description')}
                icon={IconCalendarEvent}
                breadcrumbs={[{ title: t('visits.title'), href: visitsRoute() }]}
            >
                <Button asChild>
                    <Link href="/visits/create">
                        <IconPlus className="me-2 h-4 w-4" />
                        {t('visits.newVisit')}
                    </Link>
                </Button>
            </PageHeader>

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <IconFilter className="h-4 w-4 text-brand-500" />
                        {t('visits.filterTitle')}
                    </CardTitle>
                    <CardDescription>
                        {t('visits.filterDescription')}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form
                        method="get"
                        action="/visits"
                        className="flex flex-col gap-3 sm:flex-row"
                    >
                        <div className="relative flex-1">
                            <IconSearch className="absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                name="search"
                                defaultValue={filters.search}
                                placeholder={t('visits.searchPlaceholder')}
                                className="ps-10"
                            />
                        </div>
                        <select
                            name="status"
                            defaultValue={filters.status}
                            className="h-10 rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-all outline-none hover:border-ring/50 focus:border-ring focus:ring-2 focus:ring-ring/30 focus:ring-offset-1"
                        >
                            <option value="">{t('visits.allStatuses')}</option>
                            <option value="waiting">{t('visits.waiting')}</option>
                            <option value="in-progress">{t('visits.inProgress')}</option>
                            <option value="completed">{t('visits.completed')}</option>
                            <option value="cancelled">{t('visits.cancelled')}</option>
                        </select>
                        <Button type="submit">{t('visits.filter')}</Button>
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="p-0">
                    {visitList.data.length === 0 ? (
                        <EmptyState
                            icon={IconCalendarEvent}
                            title={t('visits.noVisits')}
                            description={t('visits.noVisitsDescription')}
                            action={{
                                label: t('visits.newVisit'),
                                href: '/visits/create',
                            }}
                            className="rounded-none border-0 shadow-none"
                        />
                    ) : (
                        <DataTable className="rounded-none border-0 shadow-none">
                            <DataTableHeader>
                                <DataTableRow>
                                    <DataTableHead>{t('visits.patient')}</DataTableHead>
                                    <DataTableHead>{t('visits.doctor')}</DataTableHead>
                                    <DataTableHead>{t('visits.complaint')}</DataTableHead>
                                    <DataTableHead>{t('visits.status')}</DataTableHead>
                                    <DataTableHead className="text-end">
                                        {t('visits.actions')}
                                    </DataTableHead>
                                </DataTableRow>
                            </DataTableHeader>
                            <DataTableBody>
                                {visitList.data.map((visit) => (
                                    <DataTableRow key={visit.id}>
                                        <DataTableCell className="font-medium">
                                            {visit.patient.full_name}
                                        </DataTableCell>
                                        <DataTableCell>
                                            {visit.doctor?.name ?? (
                                                <span className="text-muted-foreground">
                                                    {t('visits.unassigned')}
                                                </span>
                                            )}
                                        </DataTableCell>
                                        <DataTableCell className="max-w-xs truncate">
                                            {visit.complaint ?? (
                                                <span className="text-muted-foreground">
                                                    —
                                                </span>
                                            )}
                                        </DataTableCell>
                                        <DataTableCell>
                                            <StatusBadge
                                                status={visit.status}
                                            />
                                        </DataTableCell>
                                        <DataTableCell className="text-end">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                asChild
                                                className="text-primary hover:bg-primary/5 hover:text-primary"
                                            >
                                                <Link
                                                    href={`/visits/${visit.id}`}
                                                >
                                                    {t('visits.view')}
                                                </Link>
                                            </Button>
                                        </DataTableCell>
                                    </DataTableRow>
                                ))}
                            </DataTableBody>
                        </DataTable>
                    )}
                </CardContent>
            </Card>

            <div className="mt-6 flex items-center justify-between">
                <Button
                    variant="outline"
                    size="sm"
                    disabled={!visitList.prev_page_url}
                    asChild
                >
                    <Link href={visitList.prev_page_url ?? '#'}>{t('visits.previous')}</Link>
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={!visitList.next_page_url}
                    asChild
                >
                    <Link href={visitList.next_page_url ?? '#'}>{t('visits.next')}</Link>
                </Button>
            </div>
        </>
    );
}
