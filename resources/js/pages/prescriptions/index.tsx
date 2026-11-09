import { Head, Link, router } from '@inertiajs/react';
import { IconPill, IconSend, IconUser } from '@tabler/icons-react';
import { useCallback } from 'react';

import { NotificationPanel } from '@/components/notification-panel';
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
import type { PushNotification } from '@/hooks/use-notification-polling';
import { useNotificationPolling } from '@/hooks/use-notification-polling';
import { useI18n } from '@/i18n';
import { show as patientsShow } from '@/routes/patients';
import { index as prescriptionsRoute } from '@/routes/prescriptions';
import { sendToPharmacy as prescriptionsSendToPharmacy } from '@/routes/prescriptions';

interface PrescriptionItem {
    medicine: { name: string };
    quantity: string;
}

interface Prescription {
    id: number;
    patient_guidance: string | null;
    status: string;
    visit: {
        patient: { id: number; full_name: string };
    };
    items: PrescriptionItem[];
}

interface Props {
    prescriptions: {
        data: Prescription[];
        next_page_url: string | null;
        prev_page_url: string | null;
    };
}

export default function PrescriptionsIndex({
    prescriptions: prescriptionList,
}: Props) {
    const { t } = useI18n();
    const handleNotification = useCallback((n: PushNotification) => {
        if (n.data.title === 'Prescription Payment') {
            router.reload({ only: ['prescriptions'] });
        }
    }, []);

    const { notifications, unreadCount, dismiss, dismissAll } =
        useNotificationPolling({
            intervalMs: 3000,
            onNotification: handleNotification,
        });

    return (
        <>
            <Head title={t('prescriptions.title')} />

            <PageHeader
                title={t('prescriptions.title')}
                description={t('prescriptions.description')}
                icon={IconPill}
                breadcrumbs={[
                    { title: t('prescriptions.title'), href: prescriptionsRoute() },
                ]}
            />

            <NotificationPanel
                notifications={notifications}
                unreadCount={unreadCount}
                onDismiss={dismiss}
                onDismissAll={dismissAll}
            />

            <Card>
                <CardHeader className="pb-2">
                    <CardTitle>{t('prescriptions.queue')}</CardTitle>
                    <CardDescription>
                        {t('prescriptions.queueDescription')}
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    {prescriptionList.data.length === 0 ? (
                        <EmptyState
                            icon={IconPill}
                            title={t('prescriptions.noPrescriptions')}
                            description={t('prescriptions.noPrescriptionsDescription')}
                            className="rounded-none border-0 shadow-none"
                        />
                    ) : (
                        <DataTable className="rounded-none border-0 shadow-none">
                            <DataTableHeader>
                                <DataTableRow>
                                    <DataTableHead>{t('prescriptions.patient')}</DataTableHead>
                                    <DataTableHead>{t('prescriptions.patientGuidance')}</DataTableHead>
                                    <DataTableHead>{t('prescriptions.items')}</DataTableHead>
                                    <DataTableHead>{t('prescriptions.status')}</DataTableHead>
                                    <DataTableHead className="text-end">
                                        {t('prescriptions.actions')}
                                    </DataTableHead>
                                </DataTableRow>
                            </DataTableHeader>
                            <DataTableBody>
                                {prescriptionList.data.map((prescription) => (
                                    <DataTableRow key={prescription.id}>
                                        <DataTableCell className="font-medium">
                                            {
                                                prescription.visit.patient
                                                    .full_name
                                            }
                                        </DataTableCell>
                                        <DataTableCell className="max-w-xs truncate">
                                            {prescription.patient_guidance ?? (
                                                <span className="text-muted-foreground">
                                                    —
                                                </span>
                                            )}
                                        </DataTableCell>
                                        <DataTableCell className="max-w-xs truncate">
                                            {prescription.items
                                                .map(
                                                    (item) =>
                                                        `${item.medicine.name.toUpperCase()} (${item.quantity})`,
                                                )
                                                .join(', ')}
                                        </DataTableCell>
                                        <DataTableCell>
                                            <StatusBadge
                                                status={prescription.status}
                                            />
                                        </DataTableCell>
                                        <DataTableCell className="text-end">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    asChild
                                                    className="text-primary hover:bg-primary/5 hover:text-primary"
                                                >
                                                    <Link
                                                        href={patientsShow.url(
                                                            prescription.visit
                                                                .patient.id,
                                                        )}
                                                    >
                                                        <IconUser className="me-1 h-4 w-4" />
                                                        {t('prescriptions.patient')}
                                                    </Link>
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    asChild
                                                    className="text-primary hover:bg-primary/5 hover:text-primary"
                                                >
                                                    <Link
                                                        href={`/prescriptions/${prescription.id}`}
                                                    >
                                                        {t('prescriptions.view')}
                                                    </Link>
                                                </Button>
                                                {prescription.status ===
                                                    'pending' && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        asChild
                                                        className="text-emerald-600 hover:bg-emerald-50 hover:text-emerald-600"
                                                    >
                                                        <Link
                                                            href={prescriptionsSendToPharmacy.url(
                                                                prescription.id,
                                                            )}
                                                            method="post"
                                                            as="button"
                                                            type="button"
                                                        >
                                                            <IconSend className="me-1 h-4 w-4" />
                                                            {t('prescriptions.sendToPharmacy')}
                                                        </Link>
                                                    </Button>
                                                )}
                                            </div>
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
                    disabled={!prescriptionList.prev_page_url}
                    asChild
                >
                    <Link href={prescriptionList.prev_page_url ?? '#'}>
                        {t('prescriptions.previous')}
                    </Link>
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={!prescriptionList.next_page_url}
                    asChild
                >
                    <Link href={prescriptionList.next_page_url ?? '#'}>
                        {t('prescriptions.next')}
                    </Link>
                </Button>
            </div>
        </>
    );
}
