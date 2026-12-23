import { Head, Link } from '@inertiajs/react';
import {
    IconActivity,
    IconAlertTriangle,
    IconCalendar,
    IconCheck,
    IconClipboardList,
    IconClock,
    IconFileInvoice,
    IconFileText,
    IconFilter,
    IconFlask,
    IconHeartbeat,
    IconMapPin,
    IconPencil,
    IconPhone,
    IconPill,
    IconPlus,
    IconPrinter,
    IconReportMedical,
    IconStethoscope,
    IconTemperature,
    IconUser,
    IconWeight,
} from '@tabler/icons-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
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
import { PageHeader } from '@/components/ui/page-header';
import { Separator } from '@/components/ui/separator';
import { StatCard } from '@/components/ui/stat-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { useI18n } from '@/i18n';
import { cn, formatCurrency } from '@/lib/utils';
import { index as patientsIndexRoute } from '@/routes/patients';
import { show as showVisitRoute } from '@/routes/visits';

interface Patient {
    id: number;
    first_name: string | null;
    last_name: string | null;
    full_name: string;
    phone: string | null;
    gender: string | null;
    date_of_birth: string | null;
    national_id: string | null;
    address: string | null;
    allergies: string | null;
    created_at: string;
}

interface TimelineItem {
    type: 'consultation' | 'prescription' | 'lab_test';
    id: number;
    visit_id?: number;
    date: string;
    display_date: string;
    doctor_name?: string | null;
    doctor_specialty?: string | null;
    service_type?: string | null;
    status?: string;
    complaint?: string | null;
    diagnosis?: string | null;
    notes?: string | null;
    treatment_plan?: string | null;
    vital_signs?: Record<string, any> | null;
    guidance?: string | null;
    items?: Array<{
        id: number;
        medicine_name?: string;
        dosage: string;
        frequency: string | null;
        duration: string | null;
        instructions: string | null;
    }>;
    test_name?: string;
    priority?: string;
    completed_at?: string | null;
    result?: {
        result: string;
        remarks: string | null;
        technician_name: string | null;
        reported_at: string | null;
    } | null;
}

interface Invoice {
    id: number;
    invoice_number: string;
    total_amount: string | number;
    paid_amount: string | number;
    status: string;
    paid_at: string | null;
    created_at: string;
}

interface Props {
    patient: Patient & { visits?: any[] };
    timeline: TimelineItem[];
    latestVitals?: Record<string, any> | null;
    diagnoses: string[];
    summary: {
        total_visits: number;
        total_prescriptions: number;
        total_lab_tests: number;
    };
    invoices: Invoice[];
}

export default function PatientsShow({
    patient,
    timeline,
    latestVitals,
    diagnoses,
    summary,
    invoices,
}: Props) {
    const { t } = useI18n();
    const [timelineFilter, setTimelineFilter] = useState<'all' | 'consultation' | 'prescription' | 'lab_test'>('all');
    const [activeTab, setActiveTab] = useState<'timeline' | 'visits' | 'invoices'>('timeline');

    const filteredTimeline = timeline.filter((item) => {
        if (timelineFilter === 'all') {
return true;
}

        return item.type === timelineFilter;
    });

    const calculateAge = (dob: string | null) => {
        if (!dob) {
return null;
}

        const birthDate = new Date(dob);
        const ageDifMs = Date.now() - birthDate.getTime();
        const ageDate = new Date(ageDifMs);

        return Math.abs(ageDate.getUTCFullYear() - 1970);
    };

    const age = calculateAge(patient.date_of_birth);

    return (
        <>
            <Head title={`${patient.full_name} - Medical History`} />

            <div className="space-y-6 p-6 lg:p-8">
                {/* Header */}
                <PageHeader
                    title={patient.full_name}
                    description={`Patient ID #${patient.id} • Registered on ${new Date(patient.created_at).toLocaleDateString()}`}
                    icon={IconReportMedical}
                    breadcrumbs={[
                        { title: t('nav.patients'), href: patientsIndexRoute() },
                        { title: patient.full_name, href: '#' },
                    ]}
                >
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" asChild>
                            <Link href={`/patients/${patient.id}/edit`}>
                                <IconPencil className="mr-1.5 h-4 w-4" />
                                {t('patients.show.edit')}
                            </Link>
                        </Button>
                        <Button size="sm" asChild>
                            <Link href={`/visits/create?patient_id=${patient.id}`}>
                                <IconPlus className="mr-1.5 h-4 w-4" />
                                {t('patients.show.newVisit')}
                            </Link>
                        </Button>
                    </div>
                </PageHeader>

                {/* Patient Summary Demographics Banner */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
                    {/* Demographics Card */}
                    <Card className="rounded-2xl border-border/60 shadow-card lg:col-span-3">
                        <CardContent className="p-5">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-3.5">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-brand-600 to-sky-400 font-bold text-xl text-white shadow-md shadow-brand-500/20">
                                        {patient.full_name.charAt(0)}
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold tracking-tight text-foreground">
                                            {patient.full_name}
                                        </h2>
                                        <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs text-muted-foreground">
                                            <span className="capitalize font-medium text-foreground">
                                                {patient.gender ?? 'Unknown gender'}
                                            </span>
                                            {age !== null && <span>• {age} years old</span>}
                                            {patient.phone && (
                                                <span className="flex items-center gap-1">
                                                    • <IconPhone className="h-3 w-3" /> {patient.phone}
                                                </span>
                                            )}
                                            {patient.national_id && <span>• ID: {patient.national_id}</span>}
                                        </div>
                                    </div>
                                </div>

                                {/* Allergies Flag */}
                                {patient.allergies ? (
                                    <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/80 px-3.5 py-2 text-xs font-semibold text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                                        <IconAlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
                                        <div>
                                            <p className="font-bold text-[11px] uppercase tracking-wider">Allergies</p>
                                            <p className="text-xs">{patient.allergies}</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-1.5 rounded-xl border border-emerald-200/70 bg-emerald-50/60 px-3 py-1.5 text-xs text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/20 dark:text-emerald-300">
                                        <IconCheck className="h-3.5 w-3.5 text-emerald-600" />
                                        <span>No Known Allergies (NKA)</span>
                                    </div>
                                )}
                            </div>

                            {/* Known Diagnoses / Chronic List */}
                            {diagnoses.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-border/40">
                                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        Historical Diagnoses:
                                    </span>
                                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                                        {diagnoses.map((diag, i) => (
                                            <Badge key={i} variant="secondary" className="text-xs font-medium">
                                                {diag}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Quick EMR Metrics */}
                    <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
                        <div className="flex items-center justify-between rounded-2xl border border-border/50 bg-muted/20 p-3.5">
                            <div>
                                <p className="text-xs text-muted-foreground">Consultations</p>
                                <p className="text-xl font-bold text-foreground">{summary.total_visits}</p>
                            </div>
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600">
                                <IconStethoscope className="h-5 w-5" />
                            </span>
                        </div>
                        <div className="flex items-center justify-between rounded-2xl border border-border/50 bg-muted/20 p-3.5">
                            <div>
                                <p className="text-xs text-muted-foreground">Prescriptions</p>
                                <p className="text-xl font-bold text-foreground">{summary.total_prescriptions}</p>
                            </div>
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600">
                                <IconPill className="h-5 w-5" />
                            </span>
                        </div>
                        <div className="flex items-center justify-between rounded-2xl border border-border/50 bg-muted/20 p-3.5">
                            <div>
                                <p className="text-xs text-muted-foreground">Lab Tests</p>
                                <p className="text-xl font-bold text-foreground">{summary.total_lab_tests}</p>
                            </div>
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                                <IconFlask className="h-5 w-5" />
                            </span>
                        </div>
                    </div>
                </div>

                {/* Latest Vitals Strip */}
                {latestVitals && (
                    <Card className="rounded-2xl border-border/60 bg-gradient-to-r from-sky-50/30 via-background to-emerald-50/30 p-4 shadow-card dark:from-sky-950/10 dark:to-emerald-950/10">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-2">
                                <IconActivity className="h-4 w-4 text-brand-600" />
                                <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                                    Latest Recorded Vitals
                                </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-4 text-xs">
                                {latestVitals.blood_pressure && (
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-muted-foreground">BP:</span>
                                        <span className="font-bold text-foreground">{latestVitals.blood_pressure}</span>
                                        <span className="text-[10px] text-muted-foreground">mmHg</span>
                                    </div>
                                )}
                                {latestVitals.heart_rate && (
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-muted-foreground">Pulse:</span>
                                        <span className="font-bold text-foreground">{latestVitals.heart_rate}</span>
                                        <span className="text-[10px] text-muted-foreground">bpm</span>
                                    </div>
                                )}
                                {latestVitals.temperature && (
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-muted-foreground">Temp:</span>
                                        <span className="font-bold text-foreground">{latestVitals.temperature}°C</span>
                                    </div>
                                )}
                                {latestVitals.oxygen_saturation && (
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-muted-foreground">SpO2:</span>
                                        <span className="font-bold text-foreground">{latestVitals.oxygen_saturation}%</span>
                                    </div>
                                )}
                                {latestVitals.weight && (
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-muted-foreground">Weight:</span>
                                        <span className="font-bold text-foreground">{latestVitals.weight} kg</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </Card>
                )}

                {/* Navigation Tabs */}
                <div className="flex items-center justify-between border-b border-border/60 pb-2">
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => setActiveTab('timeline')}
                            className={cn(
                                'rounded-xl px-4 py-2 text-xs font-semibold transition-all',
                                activeTab === 'timeline'
                                    ? 'bg-foreground text-background shadow-xs'
                                    : 'text-muted-foreground hover:text-foreground',
                            )}
                        >
                            <span className="flex items-center gap-1.5">
                                <IconReportMedical className="h-4 w-4" />
                                Medical History Timeline
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('visits')}
                            className={cn(
                                'rounded-xl px-4 py-2 text-xs font-semibold transition-all',
                                activeTab === 'visits'
                                    ? 'bg-foreground text-background shadow-xs'
                                    : 'text-muted-foreground hover:text-foreground',
                            )}
                        >
                            <span className="flex items-center gap-1.5">
                                <IconStethoscope className="h-4 w-4" />
                                All Visits ({summary.total_visits})
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('invoices')}
                            className={cn(
                                'rounded-xl px-4 py-2 text-xs font-semibold transition-all',
                                activeTab === 'invoices'
                                    ? 'bg-foreground text-background shadow-xs'
                                    : 'text-muted-foreground hover:text-foreground',
                            )}
                        >
                            <span className="flex items-center gap-1.5">
                                <IconFileInvoice className="h-4 w-4" />
                                Invoices & Bills ({invoices.length})
                            </span>
                        </button>
                    </div>

                    {/* Timeline Filters when on Timeline tab */}
                    {activeTab === 'timeline' && (
                        <div className="hidden sm:flex items-center gap-1 rounded-lg border border-border/70 bg-muted/30 p-0.5">
                            {(['all', 'consultation', 'prescription', 'lab_test'] as const).map((filter) => (
                                <button
                                    key={filter}
                                    type="button"
                                    onClick={() => setTimelineFilter(filter)}
                                    className={cn(
                                        'rounded-md px-2.5 py-1 text-[11px] font-medium transition-all capitalize',
                                        timelineFilter === filter
                                            ? 'bg-background text-foreground shadow-xs'
                                            : 'text-muted-foreground hover:text-foreground',
                                    )}
                                >
                                    {filter === 'lab_test' ? 'Lab Tests' : filter}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Tab Content: Timeline */}
                {activeTab === 'timeline' && (
                    <div className="space-y-4">
                        {filteredTimeline.length > 0 ? (
                            <div className="relative pl-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-border/80 space-y-6">
                                {filteredTimeline.map((item, idx) => (
                                    <div key={`${item.type}-${item.id}-${idx}`} className="relative group">
                                        {/* Timeline Node Dot */}
                                        <div
                                            className={cn(
                                                'absolute -left-[27px] top-4 flex h-6 w-6 items-center justify-center rounded-full border-2 border-background text-white shadow-xs',
                                                item.type === 'consultation' && 'bg-sky-500',
                                                item.type === 'prescription' && 'bg-purple-500',
                                                item.type === 'lab_test' && 'bg-emerald-500',
                                            )}
                                        >
                                            {item.type === 'consultation' && <IconStethoscope className="h-3 w-3" />}
                                            {item.type === 'prescription' && <IconPill className="h-3 w-3" />}
                                            {item.type === 'lab_test' && <IconFlask className="h-3 w-3" />}
                                        </div>

                                        {/* Timeline Card */}
                                        <Card className="rounded-2xl border-border/60 shadow-card transition-all hover:shadow-card-hover">
                                            <CardHeader className="pb-2.5">
                                                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <Badge
                                                            variant="outline"
                                                            className={cn(
                                                                'text-[10px] font-bold uppercase tracking-wider',
                                                                item.type === 'consultation' && 'border-sky-300 text-sky-700 dark:text-sky-300',
                                                                item.type === 'prescription' && 'border-purple-300 text-purple-700 dark:text-purple-300',
                                                                item.type === 'lab_test' && 'border-emerald-300 text-emerald-700 dark:text-emerald-300',
                                                            )}
                                                        >
                                                            {item.type === 'consultation' && 'Doctor Consultation'}
                                                            {item.type === 'prescription' && 'Prescription & Meds'}
                                                            {item.type === 'lab_test' && 'Laboratory Diagnostics'}
                                                        </Badge>
                                                        <span className="text-xs font-semibold text-foreground">
                                                            {item.doctor_name ? `Dr. ${item.doctor_name}` : ''}
                                                        </span>
                                                    </div>
                                                    <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                                                        <IconClock className="h-3 w-3" />
                                                        {item.display_date}
                                                    </span>
                                                </div>
                                            </CardHeader>

                                            <CardContent className="space-y-3 pt-0 text-xs">
                                                {/* Consultation Details */}
                                                {item.type === 'consultation' && (
                                                    <div className="space-y-2.5">
                                                        {item.complaint && (
                                                            <div>
                                                                <span className="font-semibold text-muted-foreground">Chief Complaint:</span>
                                                                <p className="mt-0.5 text-foreground">{item.complaint}</p>
                                                            </div>
                                                        )}
                                                        {item.diagnosis && (
                                                            <div className="rounded-xl border border-sky-200/60 bg-sky-50/50 p-2.5 dark:border-sky-900/40 dark:bg-sky-950/20">
                                                                <span className="font-bold text-sky-900 dark:text-sky-300">Diagnosis:</span>
                                                                <p className="mt-0.5 font-semibold text-foreground">{item.diagnosis}</p>
                                                            </div>
                                                        )}
                                                        {item.notes && (
                                                            <div>
                                                                <span className="font-semibold text-muted-foreground">Clinical Notes:</span>
                                                                <p className="mt-0.5 text-foreground leading-relaxed">{item.notes}</p>
                                                            </div>
                                                        )}
                                                        {item.treatment_plan && (
                                                            <div>
                                                                <span className="font-semibold text-muted-foreground">Treatment Plan:</span>
                                                                <p className="mt-0.5 text-foreground leading-relaxed">{item.treatment_plan}</p>
                                                            </div>
                                                        )}
                                                        {item.vital_signs && Object.keys(item.vital_signs).length > 0 && (
                                                            <div className="flex flex-wrap gap-2 pt-1">
                                                                {Object.entries(item.vital_signs).map(([k, v]) => (
                                                                    <Badge key={k} variant="secondary" className="text-[10px]">
                                                                        {k.replace('_', ' ')}: <strong className="ml-1">{String(v)}</strong>
                                                                    </Badge>
                                                                ))}
                                                            </div>
                                                        )}
                                                        <div className="pt-1">
                                                            <Button variant="ghost" size="sm" asChild className="h-6 text-[11px] px-2 text-brand-600">
                                                                <Link href={showVisitRoute({ visit: item.id }).url}>
                                                                    View Full Visit Record →
                                                                </Link>
                                                            </Button>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Prescription Details */}
                                                {item.type === 'prescription' && (
                                                    <div className="space-y-2.5">
                                                        <div className="flex items-center justify-between">
                                                            <span className="font-semibold text-muted-foreground">Status:</span>
                                                            <StatusBadge status={item.status ?? 'sent'} />
                                                        </div>
                                                        {item.items && item.items.length > 0 && (
                                                            <div className="rounded-xl border border-border/50 divide-y overflow-hidden">
                                                                {item.items.map((med) => (
                                                                    <div key={med.id} className="p-2.5 bg-muted/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                                                                        <div>
                                                                            <p className="font-bold text-foreground">
                                                                                {med.medicine_name ?? 'Medication'}
                                                                            </p>
                                                                            <p className="text-[11px] text-muted-foreground">
                                                                                {med.dosage} • {med.frequency ?? 'Daily'} {med.duration ? `• For ${med.duration}` : ''}
                                                                            </p>
                                                                        </div>
                                                                        {med.instructions && (
                                                                            <span className="text-[11px] italic text-muted-foreground">
                                                                                "{med.instructions}"
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                        {item.guidance && (
                                                            <p className="text-[11px] text-muted-foreground">
                                                                Guidance: {item.guidance}
                                                            </p>
                                                        )}
                                                    </div>
                                                )}

                                                {/* Laboratory Details */}
                                                {item.type === 'lab_test' && (
                                                    <div className="space-y-2.5">
                                                        <div className="flex items-center justify-between">
                                                            <span className="font-bold text-foreground text-sm">
                                                                {item.test_name}
                                                            </span>
                                                            <StatusBadge status={item.status ?? 'pending'} />
                                                        </div>
                                                        {item.notes && (
                                                            <p className="text-muted-foreground">{item.notes}</p>
                                                        )}
                                                        {item.result ? (
                                                            <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-3 dark:border-emerald-900/40 dark:bg-emerald-950/20 space-y-1.5">
                                                                <div className="flex justify-between items-center text-[11px] text-muted-foreground">
                                                                    <span>Test Result Output:</span>
                                                                    <span>By: {item.result.technician_name ?? 'Technician'}</span>
                                                                </div>
                                                                <p className="font-bold text-foreground text-sm whitespace-pre-wrap">
                                                                    {item.result.result}
                                                                </p>
                                                                {item.result.remarks && (
                                                                    <p className="text-xs italic text-muted-foreground">
                                                                        Remarks: {item.result.remarks}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <p className="text-xs text-muted-foreground italic">
                                                                Diagnostic results pending from laboratory department.
                                                            </p>
                                                        )}
                                                    </div>
                                                )}
                                            </CardContent>
                                        </Card>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <Card className="rounded-2xl border-border/60 py-12 text-center shadow-card">
                                <CardContent className="space-y-2">
                                    <IconReportMedical className="mx-auto h-10 w-10 text-muted-foreground/40" />
                                    <p className="text-sm font-semibold text-foreground">No medical timeline records found</p>
                                    <p className="text-xs text-muted-foreground">
                                        Clinical encounters, diagnoses, prescriptions, and lab tests will appear here.
                                    </p>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                )}

                {/* Tab Content: Visits Table */}
                {activeTab === 'visits' && (
                    <Card className="rounded-2xl border-border/60 shadow-card">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base font-semibold">
                                {t('patients.show.visits')}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            {patient.visits && patient.visits.length > 0 ? (
                                <DataTable>
                                    <DataTableHeader>
                                        <DataTableRow>
                                            <DataTableHead>Visit #</DataTableHead>
                                            <DataTableHead>Date</DataTableHead>
                                            <DataTableHead>Doctor</DataTableHead>
                                            <DataTableHead>Chief Complaint</DataTableHead>
                                            <DataTableHead>Diagnosis</DataTableHead>
                                            <DataTableHead>Status</DataTableHead>
                                            <DataTableHead className="text-right">Action</DataTableHead>
                                        </DataTableRow>
                                    </DataTableHeader>
                                    <DataTableBody>
                                        {patient.visits.map((visit) => (
                                            <DataTableRow key={visit.id}>
                                                <DataTableCell className="font-bold text-xs">
                                                    #{visit.id}
                                                </DataTableCell>
                                                <DataTableCell className="text-xs text-muted-foreground">
                                                    {new Date(visit.created_at).toLocaleDateString()}
                                                </DataTableCell>
                                                <DataTableCell className="text-xs font-medium">
                                                    {visit.doctor?.name ? `Dr. ${visit.doctor.name}` : 'Unassigned'}
                                                </DataTableCell>
                                                <DataTableCell className="text-xs max-w-[200px] truncate">
                                                    {visit.complaint ?? '—'}
                                                </DataTableCell>
                                                <DataTableCell className="text-xs font-semibold text-foreground">
                                                    {visit.diagnosis ?? '—'}
                                                </DataTableCell>
                                                <DataTableCell>
                                                    <StatusBadge status={visit.status} />
                                                </DataTableCell>
                                                <DataTableCell className="text-right">
                                                    <Button variant="outline" size="sm" asChild className="h-7 text-xs">
                                                        <Link href={showVisitRoute({ visit: visit.id }).url}>
                                                            View
                                                        </Link>
                                                    </Button>
                                                </DataTableCell>
                                            </DataTableRow>
                                        ))}
                                    </DataTableBody>
                                </DataTable>
                            ) : (
                                <p className="py-8 text-center text-xs text-muted-foreground">
                                    {t('patients.show.noVisits')}
                                </p>
                            )}
                        </CardContent>
                    </Card>
                )}

                {/* Tab Content: Invoices Table */}
                {activeTab === 'invoices' && (
                    <Card className="rounded-2xl border-border/60 shadow-card">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base font-semibold">
                                {t('patients.show.invoices')}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            {invoices.length > 0 ? (
                                <DataTable>
                                    <DataTableHeader>
                                        <DataTableRow>
                                            <DataTableHead>Invoice #</DataTableHead>
                                            <DataTableHead>Date</DataTableHead>
                                            <DataTableHead>Total Amount</DataTableHead>
                                            <DataTableHead>Paid Amount</DataTableHead>
                                            <DataTableHead>Status</DataTableHead>
                                            <DataTableHead className="text-right">Receipt</DataTableHead>
                                        </DataTableRow>
                                    </DataTableHeader>
                                    <DataTableBody>
                                        {invoices.map((inv) => (
                                            <DataTableRow key={inv.id}>
                                                <DataTableCell className="font-semibold text-xs text-foreground">
                                                    {inv.invoice_number}
                                                </DataTableCell>
                                                <DataTableCell className="text-xs text-muted-foreground">
                                                    {new Date(inv.created_at).toLocaleDateString()}
                                                </DataTableCell>
                                                <DataTableCell className="text-xs font-semibold text-foreground">
                                                    {formatCurrency(Number(inv.total_amount))}
                                                </DataTableCell>
                                                <DataTableCell className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                                    {formatCurrency(Number(inv.paid_amount))}
                                                </DataTableCell>
                                                <DataTableCell>
                                                    <StatusBadge status={inv.status} />
                                                </DataTableCell>
                                                <DataTableCell className="text-right">
                                                    {inv.status === 'paid' && (
                                                        <Button variant="outline" size="sm" asChild className="h-7 text-xs">
                                                            <a href={`/invoices/${inv.id}/receipt`} target="_blank" rel="noreferrer">
                                                                <IconPrinter className="mr-1 h-3.5 w-3.5" />
                                                                {t('patients.show.receipt')}
                                                            </a>
                                                        </Button>
                                                    )}
                                                </DataTableCell>
                                            </DataTableRow>
                                        ))}
                                    </DataTableBody>
                                </DataTable>
                            ) : (
                                <p className="py-8 text-center text-xs text-muted-foreground">
                                    {t('patients.show.noInvoices')}
                                </p>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}
