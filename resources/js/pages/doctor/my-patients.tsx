import { Head, Link, usePoll } from '@inertiajs/react';
import {
    IconCalendar,
    IconEye,
    IconPhone,
    IconStethoscope,
    IconUser,
    IconUsers,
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
import { PageHeader } from '@/components/ui/page-header';
import { StatusBadge } from '@/components/ui/status-badge';
import { show as visitsShow } from '@/routes/visits';

interface Patient {
    id: number;
    full_name: string;
    phone: string | null;
    gender: string | null;
    national_id: string | null;
    date_of_birth: string | null;
    address: string | null;
}

interface Visit {
    id: number;
    status: string;
    service_type: string;
    created_at: string;
    patient: Patient;
}

interface Props {
    visits: {
        data: Visit[];
        links: { url: string | null; label: string; active: boolean }[];
        next_page_url: string | null;
        prev_page_url: string | null;
    };
}

function calculateAge(dateOfBirth: string | null): number | null {
    if (dateOfBirth === null) {
        return null;
    }

    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
        age -= 1;
    }

    return age;
}

function formatGender(gender: string | null): string {
    if (gender === null) {
        return '-';
    }

    const map: Record<string, string> = {
        male: 'Male',
        female: 'Female',
        other: 'Other',
    };

    return map[gender.toLowerCase()] ?? gender;
}

function formatServiceType(serviceType: string): string {
    return serviceType
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(isoDate: string): string {
    return new Date(isoDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

export default function DoctorPatients({ visits }: Props) {
    usePoll(10000, { only: ['visits'] });

    return (
        <>
            <Head title="My Patients" />

            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <PageHeader
                    title="My Patients"
                    description="Patients assigned to your care."
                    icon={IconUsers}
                />

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <IconStethoscope className="h-4 w-4" />
                            </div>
                            Recent Visits
                        </CardTitle>
                        <CardDescription>
                            Recent patient visits assigned to you.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {visits.data.length === 0 ? (
                            <EmptyState
                                icon={IconUsers}
                                title="No patients found"
                                description="Patient visits assigned to you will appear here."
                                className="rounded-none border-0 shadow-none"
                            />
                        ) : (
                            <DataTable className="rounded-none border-0 shadow-none">
                                <DataTableHeader>
                                    <DataTableRow>
                                        <DataTableHead>Patient</DataTableHead>
                                        <DataTableHead>Age</DataTableHead>
                                        <DataTableHead>Gender</DataTableHead>
                                        <DataTableHead>Phone</DataTableHead>
                                        <DataTableHead>
                                            National ID
                                        </DataTableHead>
                                        <DataTableHead>Service</DataTableHead>
                                        <DataTableHead>Status</DataTableHead>
                                        <DataTableHead>Date</DataTableHead>
                                        <DataTableHead className="text-right">
                                            Action
                                        </DataTableHead>
                                    </DataTableRow>
                                </DataTableHeader>
                                <DataTableBody>
                                    {visits.data.map((visit) => (
                                        <DataTableRow key={visit.id}>
                                            <DataTableCell>
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-100 to-blue-200 text-blue-700 dark:from-sky-900/40 dark:to-blue-900/40 dark:text-blue-300">
                                                        <IconUser className="h-4 w-4" />
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-foreground">
                                                            {
                                                                visit.patient
                                                                    .full_name
                                                            }
                                                        </p>
                                                        {visit.patient
                                                            .address && (
                                                            <p className="max-w-[16rem] truncate text-xs text-muted-foreground">
                                                                {
                                                                    visit
                                                                        .patient
                                                                        .address
                                                                }
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </DataTableCell>
                                            <DataTableCell>
                                                {calculateAge(
                                                    visit.patient.date_of_birth,
                                                ) ?? '-'}
                                            </DataTableCell>
                                            <DataTableCell>
                                                {formatGender(
                                                    visit.patient.gender,
                                                )}
                                            </DataTableCell>
                                            <DataTableCell>
                                                <div className="flex items-center gap-1.5">
                                                    <IconPhone className="h-3.5 w-3.5 text-muted-foreground" />
                                                    <span className="text-muted-foreground">
                                                        {visit.patient.phone ??
                                                            '-'}
                                                    </span>
                                                </div>
                                            </DataTableCell>
                                            <DataTableCell className="font-mono text-xs text-muted-foreground">
                                                {visit.patient.national_id ??
                                                    '-'}
                                            </DataTableCell>
                                            <DataTableCell>
                                                <span className="inline-flex items-center rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground">
                                                    {formatServiceType(
                                                        visit.service_type,
                                                    )}
                                                </span>
                                            </DataTableCell>
                                            <DataTableCell>
                                                <StatusBadge
                                                    status={visit.status}
                                                />
                                            </DataTableCell>
                                            <DataTableCell>
                                                <div className="flex items-center gap-1.5 text-muted-foreground">
                                                    <IconCalendar className="h-3.5 w-3.5" />
                                                    <span>
                                                        {formatDate(
                                                            visit.created_at,
                                                        )}
                                                    </span>
                                                </div>
                                            </DataTableCell>
                                            <DataTableCell className="text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    asChild
                                                    className="text-primary hover:bg-primary/5 hover:text-primary"
                                                >
                                                    <Link
                                                        href={visitsShow.url(
                                                            visit.id,
                                                        )}
                                                    >
                                                        <IconEye className="mr-1 h-4 w-4" />
                                                        View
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

                <div className="flex items-center justify-between">
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={!visits.prev_page_url}
                        asChild
                    >
                        <Link href={visits.prev_page_url ?? '#'}>Previous</Link>
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={!visits.next_page_url}
                        asChild
                    >
                        <Link href={visits.next_page_url ?? '#'}>Next</Link>
                    </Button>
                </div>
            </div>
        </>
    );
}
