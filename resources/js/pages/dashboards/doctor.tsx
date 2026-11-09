import { Head, Link, router } from '@inertiajs/react';
import {
    IconCalendar,
    IconCheck,
    IconHeartbeat,
    IconMoon,
    IconSun,
    IconSunrise,
    IconUserPlus,
    IconUsers,
} from '@tabler/icons-react';
import { useCallback } from 'react';

import { NotificationPanel } from '@/components/notification-panel';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { StatusBadge } from '@/components/ui/status-badge';
import type { PushNotification } from '@/hooks/use-notification-polling';
import { useNotificationPolling } from '@/hooks/use-notification-polling';
import { doctor } from '@/routes/dashboards';
import { show as showVisit } from '@/routes/visits';

interface DoctorProfile {
    id: number;
    name: string;
    email: string;
    specialty: string | null;
    phone: string | null;
    license_number: string | null;
    bio: string | null;
    consultation_fee: number | null;
}

interface NewPatient {
    id: number;
    patient_name: string;
    status: string;
    created_at: string;
}

interface CompletedPatient {
    id: number;
    patient_name: string;
    completed_at: string;
}

interface Props {
    doctor: Pick<DoctorProfile, 'name' | 'specialty'>;
    visits: { today: number; week: number; month: number };
    patients: { today: number; week: number; month: number };
    newPatients: NewPatient[];
    completedPatients: CompletedPatient[];
    timeOfDay: { morning: number; afternoon: number; evening: number };
}

function TimeBar({
    label,
    count,
    total,
    icon: Icon,
    color,
}: {
    label: string;
    count: number;
    total: number;
    icon: React.ElementType;
    color: string;
}) {
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;

    return (
        <div className="flex items-center gap-3">
            <Icon className={`h-4 w-4 shrink-0 ${color}`} />
            <div className="flex-1">
                <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium">{label}</span>
                    <span className="text-muted-foreground">
                        {count} visits ({pct}%)
                    </span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted">
                    <div
                        className={`h-2 rounded-full ${color.replace('text-', 'bg-')}`}
                        style={{ width: `${pct}%` }}
                    />
                </div>
            </div>
        </div>
    );
}

function timeAgo(iso: string): string {
    const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);

    if (diff < 60) {
        return `${diff}s ago`;
    }

    if (diff < 3600) {
        return `${Math.floor(diff / 60)}m ago`;
    }

    if (diff < 86400) {
        return `${Math.floor(diff / 3600)}h ago`;
    }

    return `${Math.floor(diff / 86400)}d ago`;
}

export default function DoctorDashboard({
    doctor: doctorProp,
    patients,
    newPatients,
    completedPatients,
    timeOfDay,
}: Props) {
    const totalTimeVisits =
        timeOfDay.morning + timeOfDay.afternoon + timeOfDay.evening;

    const handleNotification = useCallback((_n: PushNotification) => {
        router.reload({
            only: ['newPatients', 'completedPatients', 'patients', 'visits'],
            preserveScroll: true,
            preserveState: true,
        });
    }, []);

    const { notifications, unreadCount, dismiss, dismissAll } = useNotificationPolling({ onNotification: handleNotification });

    return (
        <>
            <Head title="Doctor Dashboard" />

            <PageHeader
                title="Doctor Dashboard"
                description={`${doctorProp.specialty ? `${doctorProp.specialty} — ` : ''}${doctorProp.name}`}
                icon={IconHeartbeat}
                breadcrumbs={[{ title: 'Doctor', href: doctor() }]}
                descriptionClassName="text-base font-semibold text-foreground sm:text-lg"
            />

            <div className="mb-6 grid gap-4 sm:grid-cols-3">
                <StatCard
                    title="Today's Patients"
                    value={String(patients.today)}
                    description="unique patients"
                    icon={IconUsers}
                    variant="warning"
                />
                <StatCard
                    title="This Week's Patients"
                    value={String(patients.week)}
                    description="unique patients"
                    icon={IconUsers}
                    variant="primary"
                />
                <StatCard
                    title="This Month's Patients"
                    value={String(patients.month)}
                    description="unique patients"
                    icon={IconUsers}
                    variant="info"
                />
            </div>

            <div className="mb-6">
                <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
                    <IconUserPlus className="h-5 w-5 text-primary" />
                    New Patients
                </h2>
                {newPatients.length === 0 ? (
                    <Card>
                        <CardContent className="py-8 text-center text-sm text-muted-foreground">
                            No new patients yet.
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-3">
                        {newPatients.map((visit) => (
                            <Card
                                key={visit.id}
                                className="transition-shadow duration-300 hover:shadow-md"
                            >
                                <CardContent className="p-5">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-semibold text-foreground">
                                                {visit.patient_name}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground" suppressHydrationWarning>
                                                <IconCalendar className="mr-1 inline h-3 w-3" />
                                                {timeAgo(visit.created_at)}
                                            </p>
                                        </div>
                                        <StatusBadge status={visit.status} />
                                    </div>
                                    <div className="mt-4">
                                        <Link
                                            href={showVisit(visit.id).url}
                                            className="text-xs font-medium text-primary hover:underline"
                                        >
                                            View visit →
                                        </Link>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            <div className="mb-6">
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <IconCheck className="h-5 w-5 text-emerald-500" />
                                    Completed Patients
                                </CardTitle>
                                <CardDescription>
                                    Patients whose visits have been completed.
                                </CardDescription>
                            </div>
                            {completedPatients.length > 0 && (
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300">
                                    {completedPatients.length}
                                </span>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent>
                        {completedPatients.length === 0 ? (
                            <p className="py-4 text-center text-sm text-muted-foreground">
                                No completed patients yet.
                            </p>
                        ) : (
                            <ul className="flex flex-col gap-2">
                                {completedPatients.map((visit) => (
                                    <li
                                        key={visit.id}
                                        className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 px-4 py-3"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-medium text-foreground">
                                                {visit.patient_name}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                            <span suppressHydrationWarning>
                                                {timeAgo(visit.completed_at)}
                                            </span>
                                            <Link
                                                href={showVisit(visit.id).url}
                                                className="font-medium text-primary hover:underline"
                                            >
                                                View
                                            </Link>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>
            </div>

            <div className="mb-6">
                <NotificationPanel
                    notifications={notifications}
                    unreadCount={unreadCount}
                    onDismiss={dismiss}
                    onDismissAll={dismissAll}
                />
            </div>

            <Card className="mt-6">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <IconSunrise className="h-5 w-5 text-warning" />
                        Visit Time Distribution
                    </CardTitle>
                    <CardDescription>
                        At what times of day visits have occurred.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                    <TimeBar
                        label="Morning (6am — 12pm)"
                        count={timeOfDay.morning}
                        total={totalTimeVisits}
                        icon={IconSunrise}
                        color="text-amber-500"
                    />
                    <TimeBar
                        label="Afternoon (12pm — 6pm)"
                        count={timeOfDay.afternoon}
                        total={totalTimeVisits}
                        icon={IconSun}
                        color="text-orange-500"
                    />
                    <TimeBar
                        label="Evening (6pm — 6am)"
                        count={timeOfDay.evening}
                        total={totalTimeVisits}
                        icon={IconMoon}
                        color="text-indigo-500"
                    />
                    {totalTimeVisits === 0 && (
                        <p className="text-center text-sm text-muted-foreground">
                            No visits recorded yet.
                        </p>
                    )}
                </CardContent>
            </Card>
        </>
    );
}

DoctorDashboard.layout = {
    breadcrumbs: [
        {
            title: 'Doctor Dashboard',
            href: doctor(),
        },
    ],
};
