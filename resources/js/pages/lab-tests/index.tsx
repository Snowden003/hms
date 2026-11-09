import { Head, Link, usePage } from '@inertiajs/react';
import { IconFlask, IconPlus } from '@tabler/icons-react';
import { useMemo } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    DataTable,
    DataTableBody,
    DataTableCell,
    DataTableHead,
    DataTableHeader,
    DataTableRow,
} from '@/components/ui/data-table';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { StatusBadge } from '@/components/ui/status-badge';
import { useI18n } from '@/i18n';
import { index as labTestsRoute } from '@/routes/lab-tests';

interface LabTest {
    id: number;
    name: string;
    status: string;
    priority: string;
    visit: {
        patient: { full_name: string };
    };
    doctor: { name: string };
}

interface Props {
    labTests: {
        data: LabTest[];
        next_page_url: string | null;
        prev_page_url: string | null;
    };
}

export default function LabTestsIndex({ labTests }: Props) {
    const { t } = useI18n();
    const { auth } = usePage().props;
    const userRole = auth.user?.role as string | undefined;
    const canCreate = useMemo(
        () => userRole === 'doctor' || userRole === 'lab_technician' || userRole === 'admin',
        [userRole],
    );

    return (
        <>
            <Head title={t('labTests.title')} />

            <PageHeader
                title={t('labTests.title')}
                description={t('labTests.description')}
                icon={IconFlask}
                breadcrumbs={[{ title: t('labTests.title'), href: labTestsRoute() }]}
            >
                {canCreate && (
                    <Button asChild>
                        <Link href="/lab-tests/create">
                            <IconPlus className="me-2 h-4 w-4" />
                            {t('labTests.newLabTest')}
                        </Link>
                    </Button>
                )}
            </PageHeader>

            <Card>
                <CardContent className="p-0">
                    {labTests.data.length === 0 ? (
                        <EmptyState
                            icon={IconFlask}
                            title={t('labTests.noLabTests')}
                            description={
                                canCreate
                                    ? t('labTests.noLabTestsCreate')
                                    : t('labTests.noLabTestsDefault')
                            }
                            action={
                                canCreate
                                    ? {
                                          label: t('labTests.newLabTest'),
                                          href: '/lab-tests/create',
                                      }
                                    : undefined
                            }
                            className="rounded-none border-0 shadow-none"
                        />
                    ) : (
                        <DataTable className="rounded-none border-0 shadow-none">
                            <DataTableHeader>
                                <DataTableRow>
                                    <DataTableHead>{t('labTests.patient')}</DataTableHead>
                                    <DataTableHead>{t('labTests.test')}</DataTableHead>
                                    <DataTableHead>{t('labTests.requestedBy')}</DataTableHead>
                                    <DataTableHead>{t('labTests.priority')}</DataTableHead>
                                    <DataTableHead>{t('labTests.status')}</DataTableHead>
                                    <DataTableHead className="text-end">
                                        {t('labTests.actions')}
                                    </DataTableHead>
                                </DataTableRow>
                            </DataTableHeader>
                            <DataTableBody>
                                {labTests.data.map((test) => (
                                    <DataTableRow key={test.id}>
                                        <DataTableCell className="font-medium">
                                            {test.visit.patient.full_name}
                                        </DataTableCell>
                                        <DataTableCell>
                                            {test.name}
                                        </DataTableCell>
                                        <DataTableCell>
                                            {test.doctor.name}
                                        </DataTableCell>
                                        <DataTableCell>
                                            <StatusBadge
                                                status={
                                                    test.priority === 'urgent'
                                                        ? 'danger'
                                                        : 'info'
                                                }
                                            />
                                        </DataTableCell>
                                        <DataTableCell>
                                            <StatusBadge status={test.status} />
                                        </DataTableCell>
                                        <DataTableCell className="text-end">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                asChild
                                                className="text-primary hover:bg-primary/5 hover:text-primary"
                                            >
                                                <Link
                                                    href={`/lab-tests/${test.id}`}
                                                >
                                                    {t('labTests.view')}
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
                    disabled={!labTests.prev_page_url}
                    asChild
                >
                    <Link href={labTests.prev_page_url ?? '#'}>{t('labTests.previous')}</Link>
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={!labTests.next_page_url}
                    asChild
                >
                    <Link href={labTests.next_page_url ?? '#'}>{t('labTests.next')}</Link>
                </Button>
            </div>
        </>
    );
}
