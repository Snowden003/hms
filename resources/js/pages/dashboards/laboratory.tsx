import { Head, Link, router } from '@inertiajs/react';
import {
    IconCheck,
    IconClock,
    IconFileAnalytics,
    IconTestPipe,
    IconFlask,
    IconMicroscope,
    IconPlus,
    IconSearch,
} from '@tabler/icons-react';
import { Volume2, VolumeOff } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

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
import { StatCard } from '@/components/ui/stat-card';
import { StatusBadge } from '@/components/ui/status-badge';
import type { PushNotification } from '@/hooks/use-notification-polling';
import {
    enableNotificationSound,
    isSoundEnabled,
    onSoundEnabledChange,
    playNotificationSound,
    useNotificationPolling,
} from '@/hooks/use-notification-polling';
import { laboratory } from '@/routes/dashboards';

const LAB_ORDERS_POLL_INTERVAL_MS = 5000;

interface LabOrder {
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
    stats: {
        pending_tests: number;
        in_progress: number;
        completed_today: number;
        reports_issued: number;
    };
    labOrders: LabOrder[];
    completedToday: LabOrder[];
}

export default function LaboratoryDashboard({
    stats,
    labOrders,
    completedToday,
}: Props) {
    const seenLabOrderIds = useRef<Set<number>>(
        new Set(labOrders.map((order) => order.id)),
    );

    const [soundEnabled, setSoundEnabled] = useState(isSoundEnabled);

    useEffect(() => onSoundEnabledChange(setSoundEnabled), []);

    function handleEnableSound() {
        enableNotificationSound();
    }

    const handleNotification = useCallback((n: PushNotification) => {
        if (n.data.title === 'New Laboratory Order' || n.data.lab_test_id !== undefined) {
            router.reload({
                only: ['labOrders', 'stats', 'completedToday'],
                preserveScroll: true,
                preserveState: true,
            });
        }
    }, []);

    const { notifications, unreadCount, dismiss, dismissAll } =
        useNotificationPolling({
            onNotification: handleNotification,
        });

    useEffect(() => {
        const intervalId = setInterval(() => {
            router.reload({
                only: ['labOrders', 'stats', 'completedToday'],
                preserveState: true,
                preserveScroll: true,
            });
        }, LAB_ORDERS_POLL_INTERVAL_MS);

        return () => clearInterval(intervalId);
    }, []);

    useEffect(() => {
        const currentIds = new Set(labOrders.map((order) => order.id));
        const newOrders = labOrders.filter(
            (order) => !seenLabOrderIds.current.has(order.id),
        );

        if (newOrders.length > 0) {
            playNotificationSound();

            newOrders.forEach((order) => {
                toast.info('New lab order arrived', {
                    description: `${order.visit.patient.full_name} — ${order.name}`,
                    duration: 6000,
                });
            });
        }

        seenLabOrderIds.current = currentIds;
    }, [labOrders]);

    return (
        <>
            <Head title="Laboratory Dashboard" />

            <PageHeader
                title="Laboratory Dashboard"
                description="Track lab orders, test progress, and result delivery."
                icon={IconFlask}
                breadcrumbs={[{ title: 'Laboratory', href: laboratory() }]}
            >
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleEnableSound}
                    title={
                        soundEnabled
                            ? 'Notification sound enabled'
                            : 'Enable notification sound'
                    }
                >
                    {soundEnabled ? (
                        <Volume2 className="mr-2 h-4 w-4 text-emerald-500" />
                    ) : (
                        <VolumeOff className="mr-2 h-4 w-4" />
                    )}
                    {soundEnabled ? 'Sound on' : 'Enable sound'}
                </Button>
                <Button variant="outline" size="sm" asChild>
                    <Link href="/lab-tests">
                        <IconSearch className="mr-2 h-4 w-4" />
                        Search Sample
                    </Link>
                </Button>
                <Button size="sm" asChild>
                    <Link href="/lab-tests/create">
                        <IconPlus className="mr-2 h-4 w-4" />
                        New Test Order
                    </Link>
                </Button>
            </PageHeader>

            <NotificationPanel
                notifications={notifications}
                unreadCount={unreadCount}
                onDismiss={dismiss}
                onDismissAll={dismissAll}
            />

            <div className="mt-6 mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Pending Tests"
                    value={String(stats.pending_tests)}
                    description="Awaiting sample"
                    icon={IconClock}
                    variant="warning"
                />
                <StatCard
                    title="In Progress"
                    value={String(stats.in_progress)}
                    description="Running"
                    icon={IconFlask}
                    variant="primary"
                />
                <StatCard
                    title="Completed Today"
                    value={String(stats.completed_today)}
                    description="Today"
                    icon={IconCheck}
                    variant="success"
                />
                <StatCard
                    title="Reports Issued"
                    value={String(stats.reports_issued)}
                    description="Today"
                    icon={IconFileAnalytics}
                    variant="info"
                />
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Lab Orders</CardTitle>
                            <CardDescription>
                                Recent test requests and their status.
                            </CardDescription>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/lab-tests">
                                <IconMicroscope className="mr-2 h-4 w-4" />
                                View All
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {labOrders.length === 0 ? (
                            <EmptyState
                                icon={IconFlask}
                                title="No lab orders in queue"
                                description="New test orders will appear here."
                            />
                        ) : (
                            <DataTable>
                                <DataTableHeader>
                                    <DataTableRow>
                                        <DataTableHead>Patient</DataTableHead>
                                        <DataTableHead>Test</DataTableHead>
                                        <DataTableHead>
                                            Requested By
                                        </DataTableHead>
                                        <DataTableHead>Priority</DataTableHead>
                                        <DataTableHead>Status</DataTableHead>
                                    </DataTableRow>
                                </DataTableHeader>
                                <DataTableBody>
                                    {labOrders.map((order) => (
                                        <DataTableRow key={order.id}>
                                            <DataTableCell className="font-medium">
                                                {order.visit.patient.full_name}
                                            </DataTableCell>
                                            <DataTableCell>
                                                {order.name}
                                            </DataTableCell>
                                            <DataTableCell>
                                                {order.doctor.name}
                                            </DataTableCell>
                                            <DataTableCell>
                                                <StatusBadge
                                                    status={
                                                        order.priority ===
                                                        'urgent'
                                                            ? 'danger'
                                                            : 'info'
                                                    }
                                                />
                                            </DataTableCell>
                                            <DataTableCell>
                                                <StatusBadge
                                                    status={order.status}
                                                />
                                            </DataTableCell>
                                        </DataTableRow>
                                    ))}
                                </DataTableBody>
                            </DataTable>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                        <CardDescription>
                            Common laboratory tasks.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-3">
                        <QuickAction
                            icon={IconTestPipe}
                            label="Register Sample"
                            href="/lab-tests"
                            color="bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-300"
                        />
                        <QuickAction
                            icon={IconMicroscope}
                            label="Enter Results"
                            href="/lab-tests"
                            color="bg-sky-50 text-sky-600 dark:bg-sky-900/20 dark:text-sky-300"
                        />
                        <QuickAction
                            icon={IconFileAnalytics}
                            label="Generate Report"
                            href="/lab-tests"
                            color="bg-violet-50 text-violet-600 dark:bg-violet-900/20 dark:text-violet-300"
                        />
                        <QuickAction
                            icon={IconSearch}
                            label="Track Sample"
                            href="/lab-tests"
                            color="bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-300"
                        />
                    </CardContent>
                </Card>
            </div>

            {completedToday.length > 0 && (
                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle>Completed Today</CardTitle>
                        <CardDescription>
                            Tests completed and reported today.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <DataTable>
                            <DataTableHeader>
                                <DataTableRow>
                                    <DataTableHead>Patient</DataTableHead>
                                    <DataTableHead>Test</DataTableHead>
                                    <DataTableHead>Status</DataTableHead>
                                </DataTableRow>
                            </DataTableHeader>
                            <DataTableBody>
                                {completedToday.map((order) => (
                                    <DataTableRow key={order.id}>
                                        <DataTableCell className="font-medium">
                                            {order.visit.patient.full_name}
                                        </DataTableCell>
                                        <DataTableCell>
                                            {order.name}
                                        </DataTableCell>
                                        <DataTableCell>
                                            <StatusBadge
                                                status={order.status}
                                            />
                                        </DataTableCell>
                                    </DataTableRow>
                                ))}
                            </DataTableBody>
                        </DataTable>
                    </CardContent>
                </Card>
            )}
        </>
    );
}

function QuickAction({
    icon: Icon,
    label,
    href,
    color,
}: {
    icon: React.ElementType;
    label: string;
    href: string;
    color: string;
}) {
    return (
        <Link
            href={href}
            className="group hover:shadow-card-hover flex items-center gap-3 rounded-xl border border-border/60 bg-card p-3 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30"
        >
            <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-110 ${color}`}
            >
                <Icon className="h-5 w-5" />
            </div>
            <span className="text-sm font-semibold text-foreground">
                {label}
            </span>
        </Link>
    );
}

LaboratoryDashboard.layout = {
    breadcrumbs: [
        {
            title: 'Laboratory',
            href: laboratory(),
        },
    ],
};
