import { Head, Link } from '@inertiajs/react';
import {
    IconDownload,
    IconFileText,
    IconPlus,
    IconSearch,
    IconUsers,
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';

import { RegisterPatientModal  } from '@/components/register-patient-modal';
import type {DoctorOption} from '@/components/register-patient-modal';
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
import { useI18n } from '@/i18n';
import { index as patientsRoute } from '@/routes/patients';

interface Patient {
    id: number;
    full_name: string;
    phone: string | null;
}

interface Props {
    patients: {
        data: Patient[];
        links: { url: string | null; label: string; active: boolean }[];
        next_page_url: string | null;
        prev_page_url: string | null;
    };
    filters: { search?: string };
    receiptUrl?: string;
    doctors?: DoctorOption[];
}

export default function PatientsIndex({
    patients: patientList,
    filters,
    receiptUrl,
    doctors = [],
}: Props) {
    const { t } = useI18n();
    const [registerModalOpen, setRegisterModalOpen] = useState(false);

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);

        if (urlParams.get('register') === '1') {
            setRegisterModalOpen(true);
        }
    }, []);

    return (
        <>
            <Head title={t('patients.title')} />

            {receiptUrl && (
                <Card className="mb-6 border-success/30 bg-success/10 dark:border-success/30 dark:bg-success/10">
                    <CardContent className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200">
                            <IconFileText className="h-5 w-5 text-success" />
                            <span className="font-semibold">
                                {t('patients.receiptGenerated')}
                            </span>
                        </div>
                        <Button asChild variant="outline" size="sm">
                            <a
                                href={receiptUrl}
                                target="_blank"
                                rel="noreferrer"
                            >
                                <IconDownload className="me-2 h-4 w-4" />
                                {t('patients.downloadReceipt')}
                            </a>
                        </Button>
                    </CardContent>
                </Card>
            )}

            <PageHeader
                title={t('patients.title')}
                description={t('patients.description')}
                icon={IconUsers}
                breadcrumbs={[{ title: t('patients.title'), href: patientsRoute() }]}
            >
                <Button
                    onClick={() => setRegisterModalOpen(true)}
                    className="rounded-xl bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 font-semibold text-white shadow-md shadow-sky-500/25 ring-1 ring-white/30 hover:scale-105 transition-all"
                >
                    <IconPlus className="me-2 h-4 w-4" />
                    {t('patients.register')}
                </Button>
            </PageHeader>

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle>{t('patients.searchTitle')}</CardTitle>
                    <CardDescription>
                        {t('patients.searchDescription')}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form
                        method="get"
                        action="/patients"
                        className="flex gap-2"
                    >
                        <div className="relative flex-1">
                            <IconSearch className="absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                name="search"
                                defaultValue={filters.search}
                                placeholder={t('patients.searchPlaceholder')}
                                className="ps-10"
                            />
                        </div>
                        <Button type="submit">{t('patients.search')}</Button>
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="p-0">
                    {patientList.data.length === 0 ? (
                        <EmptyState
                            icon={IconUsers}
                            title={t('patients.noPatients')}
                            description={t('patients.noPatientsDescription')}
                            action={{
                                label: t('patients.register'),
                                href: '/patients/create',
                            }}
                            className="rounded-none border-0 shadow-none"
                        />
                    ) : (
                        <DataTable className="rounded-none border-0 shadow-none">
                            <DataTableHeader>
                                <DataTableRow>
                                    <DataTableHead>{t('patients.name')}</DataTableHead>
                                    <DataTableHead>{t('patients.phone')}</DataTableHead>
                                    <DataTableHead className="text-end">
                                        {t('patients.actions')}
                                    </DataTableHead>
                                </DataTableRow>
                            </DataTableHeader>
                            <DataTableBody>
                                {patientList.data.map((patient) => (
                                    <DataTableRow key={patient.id}>
                                        <DataTableCell className="font-medium">
                                            {patient.full_name}
                                        </DataTableCell>
                                        <DataTableCell>
                                            {patient.phone ?? (
                                                <span className="text-muted-foreground">
                                                    —
                                                </span>
                                            )}
                                        </DataTableCell>
                                        <DataTableCell className="text-end">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                asChild
                                                className="text-primary hover:bg-primary/5 hover:text-primary"
                                            >
                                                <Link
                                                    href={`/patients/${patient.id}`}
                                                >
                                                    {t('patients.view')}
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
                    disabled={!patientList.prev_page_url}
                    asChild
                >
                    <Link href={patientList.prev_page_url ?? '#'}>
                        {t('patients.previous')}
                    </Link>
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={!patientList.next_page_url}
                    asChild
                >
                    <Link href={patientList.next_page_url ?? '#'}>{t('patients.next')}</Link>
                </Button>
            </div>

            <RegisterPatientModal
                open={registerModalOpen}
                onOpenChange={setRegisterModalOpen}
                doctors={doctors}
            />
        </>
    );
}
