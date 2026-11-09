import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    IconCalendar,
    IconCash,
    IconFlask,
    IconMedicalCross,
    IconPill,
    IconReceipt,
    IconStethoscope,
    IconUser,
} from '@tabler/icons-react';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';


import { MedicineSearchInput } from '@/components/medicine-search-input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { useI18n } from '@/i18n/I18nProvider';
import { formatCurrency } from '@/lib/utils';

interface Medicine {
    id: number;
    name: string;
    code: string;
    unit: string;
    stock_quantity: number;
    unit_price?: string;
}

interface PrescriptionItem {
    id: number;
    medicine: Medicine;
    quantity: string;
    dosage: string;
    duration: string;
    instructions: string | null;
}

interface Prescription {
    id: number;
    patient_guidance: string | null;
    status: string;
    created_at: string;
    doctor: { name: string };
    items: PrescriptionItem[];
}

interface LabResult {
    id: number;
    result_value: string;
    reference_range: string | null;
    notes: string | null;
    technician: { name: string } | null;
}

interface LabTest {
    id: number;
    name: string;
    status: string;
    notes: string | null;
    result: LabResult | null;
}

interface InvoiceItem {
    id: number;
    description: string;
    quantity: number;
    unit_price: string;
    total_price: string;
}

interface Invoice {
    id: number;
    invoice_number: string;
    total_amount: string;
    status: string;
    items: InvoiceItem[];
}

interface Patient {
    id: number;
    full_name: string;
    phone: string | null;
    gender: string | null;
}

interface Doctor {
    id: number;
    name: string;
}

interface VitalSigns {
    blood_pressure: string | null;
    pulse: number | null;
    temperature: number | null;
    weight: number | null;
    oxygen_saturation: number | null;
}

interface Visit {
    id: number;
    status: string;
    complaint: string | null;
    diagnosis: string | null;
    notes: string | null;
    treatment_plan: string | null;
    vital_signs: VitalSigns | null;
    follow_up_date: string | null;
    service_type: string;
    created_at: string;
    patient: Patient;
    doctor: Doctor | null;
    prescriptions: Prescription[];
    lab_tests: LabTest[];
    invoice: Invoice | null;
}

function statusBadge(status: string, label: string) {
    switch (status) {
        case 'completed':
            return <Badge variant="default">{label}</Badge>;
        case 'in-progress':
            return <Badge variant="secondary">{label}</Badge>;
        case 'waiting':
            return <Badge variant="outline">{label}</Badge>;
        default:
            return <Badge variant="outline">{label}</Badge>;
    }
}

function headerStatusBadge(status: string, label: string) {
    const baseClasses =
        'inline-flex items-center rounded-full px-3 py-1 text-sm font-medium backdrop-blur-sm';

    switch (status) {
        case 'completed':
            return (
                <span className={`${baseClasses} bg-emerald-400/20 text-emerald-50`}>
                    {label}
                </span>
            );
        case 'in-progress':
            return (
                <span className={`${baseClasses} bg-blue-400/20 text-blue-50`}>
                    {label}
                </span>
            );
        case 'waiting':
            return (
                <span className={`${baseClasses} bg-amber-400/20 text-amber-50`}>
                    {label}
                </span>
            );
        case 'cancelled':
            return (
                <span className={`${baseClasses} bg-red-400/20 text-red-50`}>
                    {label}
                </span>
            );
        default:
            return (
                <span className={`${baseClasses} bg-white/20 text-white`}>
                    {label}
                </span>
            );
    }
}

interface Props {
    visit: Visit;
}

interface FlashMessage {
    status?: string;
    toast?: {
        type: 'success' | 'error' | 'warning' | 'info';
        message: string;
    };
}

interface PageProps {
    flash?: FlashMessage;
    auth?: {
        user?: {
            role?: string;
        };
    };
    [key: string]: unknown;
}

export default function VisitsShow({ visit }: Props) {
    const { t } = useI18n();
    const { props } = usePage<PageProps>();
    const isDoctor = props.auth?.user?.role === 'doctor';

    const statusLabel = (status: string) => {
        switch (status) {
            case 'completed':
                return t('visits.show.statusCompleted');
            case 'in-progress':
                return t('visits.show.statusInProgress');
            case 'waiting':
                return t('visits.show.statusWaiting');
            case 'cancelled':
                return t('visits.show.statusCancelled');
            default:
                return status;
        }
    };

    const { data, setData, put, processing, errors } = useForm({
        status: visit.status,
        complaint: visit.complaint ?? '',
        diagnosis: visit.diagnosis ?? '',
        notes: visit.notes ?? '',
        treatment_plan: visit.treatment_plan ?? '',
        follow_up_date: visit.follow_up_date ?? '',
        vital_signs: {
            blood_pressure: visit.vital_signs?.blood_pressure ?? '',
            pulse: visit.vital_signs?.pulse ?? '',
            temperature: visit.vital_signs?.temperature ?? '',
            weight: visit.vital_signs?.weight ?? '',
            oxygen_saturation: visit.vital_signs?.oxygen_saturation ?? '',
        },
    });

    const [prescriptionItems, setPrescriptionItems] = useState<
        {
            medicine_id: string;
            medicine_name: string;
            quantity: string;
            dosage: string;
            duration: string;
            instructions: string;
        }[]
    >([]);
    const [draftItem, setDraftItem] = useState({
        medicine_id: '',
        medicine_name: '',
        quantity: '',
        dosage: '',
        duration: '',
        instructions: '',
    });
    const [draftSelectedMedicine, setDraftSelectedMedicine] =
        useState<Medicine | null>(null);

    const {
        data: prescriptionData,
        setData: setPrescriptionData,
        post: postPrescription,
        processing: prescriptionProcessing,
        errors: prescriptionErrors,
        reset: resetPrescription,
    } = useForm({
        visit_id: visit.id,
        patient_guidance: '',
        send_to_pharmacy: true,
        items: prescriptionItems,
    });

    useEffect(() => {
        const flash = props.flash;

        if (flash?.status) {
            toast.success(flash.status);
        }

        if (flash?.toast) {
            const { type, message } = flash.toast;

            if (type === 'success') {
                toast.success(message);
            } else if (type === 'error') {
                toast.error(message);
            } else if (type === 'warning') {
                toast.warning(message);
            } else {
                toast.info(message);
            }
        }
    }, [props.flash]);

    function handleNotesSubmit(e: React.FormEvent) {
        e.preventDefault();
        put(`/visits/${visit.id}`, {
            onSuccess: () => {
                toast.success(t('visits.show.visitNotesSaved'));
            },
            onError: () => {
                toast.error(t('visits.show.visitNotesFailed'));
            },
        });
    }

    function removePrescriptionItem(index: number) {
        const next = prescriptionItems.filter((_, i) => i !== index);
        setPrescriptionItems(next);
        setPrescriptionData('items', next);
    }

    function updateDraftItem(field: string, value: string) {
        setDraftItem((prev) => ({ ...prev, [field]: value }));
    }

    function selectDraftMedicine(medicine: Medicine | null) {
        setDraftSelectedMedicine(medicine);

        if (medicine) {
            setDraftItem((prev) => ({
                ...prev,
                medicine_id: String(medicine.id),
            }));
        } else {
            setDraftItem((prev) => ({ ...prev, medicine_id: '' }));
        }
    }

    function addDraftItemToPrescription() {
        if (!draftItem.medicine_id) {
            toast.error(t('visits.show.selectMedicineFirst'));

            return;
        }

        if (!draftItem.quantity || !draftItem.dosage || !draftItem.duration) {
            toast.error(t('visits.show.fillRequiredFields'));

            return;
        }

        const itemToAdd = {
            ...draftItem,
            medicine_name: draftSelectedMedicine?.name ?? '',
        };
        const next = [...prescriptionItems, itemToAdd];
        setPrescriptionItems(next);
        setPrescriptionData('items', next);

        setDraftItem({
            medicine_id: '',
            medicine_name: '',
            quantity: '',
            dosage: '',
            duration: '',
            instructions: '',
        });
        setDraftSelectedMedicine(null);
        toast.success(t('visits.show.medicineAdded'));
    }

    function handlePrescriptionSubmit(e: React.FormEvent) {
        e.preventDefault();

        if (prescriptionItems.length === 0) {
            toast.error(
                t('visits.show.addAtLeastOneMedicine'),
            );

            return;
        }

        postPrescription('/prescriptions', {
            onSuccess: () => {
                toast.success(
                    t('visits.show.prescriptionSentSuccess'),
                    {
                        className:
                            'border-green-200 bg-green-50 text-green-900 dark:border-green-900 dark:bg-green-950 dark:text-green-100',
                    },
                );
                resetPrescription();
                setPrescriptionItems([]);
                setDraftItem({
                    medicine_id: '',
                    medicine_name: '',
                    quantity: '',
                    dosage: '',
                    duration: '',
                    instructions: '',
                });
                setDraftSelectedMedicine(null);
            },
            onError: () => {
                toast.error(
                    t('visits.show.prescriptionFailed'),
                );
            },
        });
    }

    return (
        <>
            <Head title={`${t('visits.show.visit')} #${visit.id}`} />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 p-6 text-white shadow-card">
                    <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="flex items-center gap-2 text-brand-100">
                                <IconMedicalCross className="h-4 w-4" />
                                <span className="text-sm font-medium">
                                    {t('visits.show.visit')} #{visit.id}
                                </span>
                            </div>
                            <h1 className="mt-1 text-3xl font-bold tracking-tight">
                                {visit.patient.full_name}
                            </h1>
                            <p className="mt-1 text-brand-100">
                                {visit.service_type} •{' '}
                                {new Date(
                                    visit.created_at,
                                ).toLocaleDateString()}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            {headerStatusBadge(visit.status, statusLabel(visit.status))}
                            {isDoctor && (
                                <Button size="sm" variant="secondary" asChild>
                                    <Link
                                        href={`/prescriptions/create?visit_id=${visit.id}`}
                                    >
                                        <IconPill className="mr-1 h-4 w-4" />
                                        {t('visits.show.prescription')}
                                    </Link>
                                </Button>
                            )}
                            <Button
                                size="sm"
                                variant="outline"
                                className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                                asChild
                            >
                                <Link
                                    href={`/lab-tests/create?visit_id=${visit.id}`}
                                >
                                    <IconFlask className="mr-1 h-4 w-4" />
                                    {t('visits.show.labTest')}
                                </Link>
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                                asChild
                            >
                                <Link
                                    href={`/invoices/create?visit_id=${visit.id}`}
                                >
                                    <IconReceipt className="mr-1 h-4 w-4" />
                                    {t('visits.show.invoice')}
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <Card className="border-none shadow-card lg:col-span-2">
                        <CardHeader className="pb-4">
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <IconStethoscope className="h-5 w-5 text-brand-600" />
                                {t('visits.show.clinicalNotes')}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form
                                onSubmit={handleNotesSubmit}
                                className="grid gap-6"
                            >
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="grid gap-2">
                                        <Label htmlFor="status">{t('visits.show.status')}</Label>
                                        <select
                                            id="status"
                                            value={data.status}
                                            onChange={(e) =>
                                                setData('status', e.target.value)
                                            }
                                            className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                                        >
                                            <option value="waiting">{t('visits.show.statusWaiting')}</option>
                                            <option value="in-progress">{t('visits.show.statusInProgress')}</option>
                                            <option value="completed">{t('visits.show.statusCompleted')}</option>
                                            <option value="cancelled">{t('visits.show.statusCancelled')}</option>
                                        </select>
                                        {errors.status && (
                                            <p className="text-sm text-red-600">{errors.status}</p>
                                        )}
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="complaint">
                                            {t('visits.show.chiefComplaint')}
                                            <span className="ml-1 text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="complaint"
                                            value={data.complaint}
                                            onChange={(e) => setData('complaint', e.target.value)}
                                            placeholder={t('visits.show.complaintPlaceholder')}
                                        />
                                        {errors.complaint && (
                                            <p className="text-sm text-red-600">{errors.complaint}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="diagnosis">{t('visits.show.diagnosis')}</Label>
                                    <Input
                                        id="diagnosis"
                                        value={data.diagnosis}
                                        onChange={(e) => setData('diagnosis', e.target.value)}
                                        placeholder={t('visits.show.diagnosisPlaceholder')}
                                    />
                                    {errors.diagnosis && (
                                        <p className="text-sm text-red-600">{errors.diagnosis}</p>
                                    )}
                                </div>

                                <div className="rounded-xl border border-border bg-muted/30 p-4">
                                    <p className="mb-3 text-sm font-medium text-muted-foreground">{t('visits.show.vitalSigns')}</p>
                                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                        <div className="grid gap-1.5">
                                            <Label htmlFor="bp" className="text-xs">{t('visits.show.bloodPressure')}</Label>
                                            <Input
                                                id="bp"
                                                value={data.vital_signs.blood_pressure ?? ''}
                                                onChange={(e) =>
                                                    setData('vital_signs', {
                                                        ...data.vital_signs,
                                                        blood_pressure: e.target.value,
                                                    })
                                                }
                                                placeholder="120/80"
                                                className="h-8 text-sm"
                                            />
                                        </div>
                                        <div className="grid gap-1.5">
                                            <Label htmlFor="pulse" className="text-xs">{t('visits.show.pulse')}</Label>
                                            <Input
                                                id="pulse"
                                                type="number"
                                                value={data.vital_signs.pulse ?? ''}
                                                onChange={(e) =>
                                                    setData('vital_signs', {
                                                        ...data.vital_signs,
                                                        pulse: e.target.value,
                                                    })
                                                }
                                                placeholder="72"
                                                className="h-8 text-sm"
                                            />
                                        </div>
                                        <div className="grid gap-1.5">
                                            <Label htmlFor="temp" className="text-xs">{t('visits.show.temperature')}</Label>
                                            <Input
                                                id="temp"
                                                type="number"
                                                step="0.1"
                                                value={data.vital_signs.temperature ?? ''}
                                                onChange={(e) =>
                                                    setData('vital_signs', {
                                                        ...data.vital_signs,
                                                        temperature: e.target.value,
                                                    })
                                                }
                                                placeholder="37.0"
                                                className="h-8 text-sm"
                                            />
                                        </div>
                                        <div className="grid gap-1.5">
                                            <Label htmlFor="weight" className="text-xs">{t('visits.show.weight')}</Label>
                                            <Input
                                                id="weight"
                                                type="number"
                                                step="0.1"
                                                value={data.vital_signs.weight ?? ''}
                                                onChange={(e) =>
                                                    setData('vital_signs', {
                                                        ...data.vital_signs,
                                                        weight: e.target.value,
                                                    })
                                                }
                                                placeholder="70"
                                                className="h-8 text-sm"
                                            />
                                        </div>
                                        <div className="grid gap-1.5">
                                            <Label htmlFor="spo2" className="text-xs">{t('visits.show.oxygenSaturation')}</Label>
                                            <Input
                                                id="spo2"
                                                type="number"
                                                value={data.vital_signs.oxygen_saturation ?? ''}
                                                onChange={(e) =>
                                                    setData('vital_signs', {
                                                        ...data.vital_signs,
                                                        oxygen_saturation: e.target.value,
                                                    })
                                                }
                                                placeholder="98"
                                                className="h-8 text-sm"
                                            />
                                        </div>
                                        <div className="grid gap-1.5">
                                            <Label htmlFor="follow_up" className="text-xs">{t('visits.show.followUpDate')}</Label>
                                            <Input
                                                id="follow_up"
                                                type="date"
                                                value={data.follow_up_date}
                                                onChange={(e) => setData('follow_up_date', e.target.value)}
                                                className="h-8 text-sm"
                                            />
                                            {errors.follow_up_date && (
                                                <p className="text-xs text-red-600">{errors.follow_up_date}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="notes">{t('visits.show.clinicalNotesLabel')}</Label>
                                    <Textarea
                                        id="notes"
                                        value={data.notes}
                                        onChange={(e) => setData('notes', e.target.value)}
                                        rows={4}
                                        placeholder={t('visits.show.notesPlaceholder')}
                                    />
                                    {errors.notes && (
                                        <p className="text-sm text-red-600">{errors.notes}</p>
                                    )}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="treatment_plan">{t('visits.show.treatmentPlan')}</Label>
                                    <Textarea
                                        id="treatment_plan"
                                        value={data.treatment_plan}
                                        onChange={(e) => setData('treatment_plan', e.target.value)}
                                        rows={3}
                                        placeholder={t('visits.show.treatmentPlanPlaceholder')}
                                    />
                                    {errors.treatment_plan && (
                                        <p className="text-sm text-red-600">{errors.treatment_plan}</p>
                                    )}
                                </div>

                                <div className="flex justify-end">
                                    <Button type="submit" disabled={processing}>
                                        {t('visits.show.saveNotes')}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-card">
                        <CardHeader className="pb-4">
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <IconUser className="h-5 w-5 text-brand-600" />
                                {t('visits.show.patient')}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-3">
                            <div className="flex items-center gap-3 rounded-lg bg-brand-50 p-3 dark:bg-brand-950/30">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-300">
                                    <IconUser className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        {t('visits.show.fullName')}
                                    </p>
                                    <p className="font-medium">
                                        {visit.patient.full_name}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 rounded-lg p-2">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                    <IconReceipt className="h-4 w-4" />
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        {t('visits.show.phone')}
                                    </p>
                                    <p className="font-medium">
                                        {visit.patient.phone ?? '-'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 rounded-lg p-2">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                    <IconUser className="h-4 w-4" />
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        {t('visits.show.gender')}
                                    </p>
                                    <p className="font-medium">
                                        {visit.patient.gender ?? '-'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 rounded-lg p-2">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                    <IconStethoscope className="h-4 w-4" />
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        {t('visits.show.doctor')}
                                    </p>
                                    <p className="font-medium">
                                        {visit.doctor?.name ?? t('visits.show.unassigned')}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 rounded-lg p-2">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                    <IconCalendar className="h-4 w-4" />
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        {t('visits.show.status')}
                                    </p>
                                    <p className="font-medium">
                                        {statusBadge(visit.status, statusLabel(visit.status))}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Separator />

                {isDoctor && (
                    <Card className="border-none shadow-card">
                        <CardHeader className="pb-4">
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <IconPill className="h-5 w-5 text-brand-600" />
                                {t('visits.show.writePrescription')}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form
                                onSubmit={handlePrescriptionSubmit}
                                className="grid gap-6"
                            >
                            <div className="rounded-xl border border-border p-4">
                                <h3 className="mb-4 text-sm font-medium text-muted-foreground">
                                    {t('visits.show.addMedicine')}
                                </h3>

                                <div className="grid gap-4 md:grid-cols-5">
                                    <div className="grid gap-2 md:col-span-2">
                                        <Label>{t('visits.show.medicine')}</Label>
                                        <MedicineSearchInput
                                            selected={draftSelectedMedicine}
                                            onSelect={selectDraftMedicine}
                                            placeholder={t('visits.show.medicineSearchPlaceholder')}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="draft-quantity">
                                            {t('visits.show.quantity')}
                                        </Label>
                                        <Input
                                            id="draft-quantity"
                                            type="number"
                                            step="0.01"
                                            value={draftItem.quantity}
                                            onChange={(e) =>
                                                updateDraftItem(
                                                    'quantity',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="e.g. 2"
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="draft-dosage">
                                            {t('visits.show.dosage')}
                                        </Label>
                                        <Input
                                            id="draft-dosage"
                                            value={draftItem.dosage}
                                            onChange={(e) =>
                                                updateDraftItem(
                                                    'dosage',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="e.g. 500mg"
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="draft-duration">
                                            {t('visits.show.duration')}
                                        </Label>
                                        <Input
                                            id="draft-duration"
                                            value={draftItem.duration}
                                            onChange={(e) =>
                                                updateDraftItem(
                                                    'duration',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="e.g. 5 days"
                                        />
                                    </div>

                                    <div className="grid gap-2 md:col-span-5">
                                        <Label htmlFor="draft-instructions">
                                            {t('visits.show.notesForMedicine')}
                                        </Label>
                                        <Input
                                            id="draft-instructions"
                                            value={draftItem.instructions}
                                            onChange={(e) =>
                                                updateDraftItem(
                                                    'instructions',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder={t('visits.show.notesForMedicinePlaceholder')}
                                        />
                                    </div>
                                </div>

                                <div className="mt-4 flex justify-end">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={addDraftItemToPrescription}
                                    >
                                        <Plus className="mr-1 h-4 w-4" />
                                        {t('visits.show.addToPrescription')}
                                    </Button>
                                </div>
                            </div>

                            {prescriptionItems.length > 0 && (
                                <div className="grid gap-3">
                                    <h3 className="text-sm font-medium text-muted-foreground">
                                        {t('visits.show.prescriptionMedicines')}
                                    </h3>
                                    {prescriptionItems.map((item, index) => (
                                        <div
                                            key={index}
                                            className="flex items-start justify-between rounded-lg border border-border p-3"
                                        >
                                            <div>
                                                <p className="font-medium text-foreground">
                                                    {item.medicine_name ||
                                                        t('visits.show.unknownMedicine')}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {item.quantity} ×{' '}
                                                    {item.dosage} ·{' '}
                                                    {item.duration}
                                                </p>
                                                {item.instructions && (
                                                    <p className="text-xs text-muted-foreground">
                                                        {item.instructions}
                                                    </p>
                                                )}
                                            </div>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() =>
                                                    removePrescriptionItem(
                                                        index,
                                                    )
                                                }
                                                className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {prescriptionErrors.items && (
                                <p className="text-sm text-red-600">
                                    {prescriptionErrors.items}
                                </p>
                            )}

                            <div className="grid gap-2">
                                <Label htmlFor="patient-guidance">
                                    {t('visits.show.patientGuidance')}
                                </Label>
                                <Textarea
                                    id="patient-guidance"
                                    value={prescriptionData.patient_guidance}
                                    onChange={(e) =>
                                        setPrescriptionData(
                                            'patient_guidance',
                                            e.target.value,
                                        )
                                    }
                                    rows={4}
                                    placeholder={t('visits.show.patientGuidancePlaceholder')}
                                />
                                {prescriptionErrors.patient_guidance && (
                                    <p className="text-sm text-red-600">
                                        {prescriptionErrors.patient_guidance}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end">
                                <Button
                                    type="submit"
                                    disabled={prescriptionProcessing}
                                >
                                    {t('visits.show.sendToPharmacy')}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
                )}

                <div>
                    <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <h2 className="text-lg font-semibold">
                            {t('visits.show.prescriptions')}
                        </h2>
                        {isDoctor && (
                            <Button size="sm" asChild>
                                <Link
                                    href={`/prescriptions/create?visit_id=${visit.id}`}
                                >
                                    <Plus className="mr-1 h-4 w-4" />
                                    {t('visits.show.addPrescription')}
                                </Link>
                            </Button>
                        )}
                    </div>

                    {visit.prescriptions.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            {t('visits.show.noPrescriptions')}
                        </p>
                    ) : (
                        <div className="grid gap-4">
                            {visit.prescriptions.map((prescription) => (
                                <Card
                                    key={prescription.id}
                                    className="border-none shadow-card"
                                >
                                    <CardHeader className="pb-3">
                                        <div className="flex items-center justify-between">
                                            <CardTitle className="text-base">
                                                {t('visits.show.prescriptionNumber')} #
                                                {prescription.id}
                                            </CardTitle>
                                            {statusBadge(prescription.status, statusLabel(prescription.status))}
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                            {t('visits.show.by')}{' '}
                                            {prescription.doctor?.name ??
                                                t('visits.show.unknown')}{' '}
                                            •{' '}
                                            {new Date(
                                                prescription.created_at,
                                            ).toLocaleDateString()}
                                        </p>
                                    </CardHeader>
                                    <CardContent className="grid gap-4">
                                        {prescription.patient_guidance && (
                                            <div className="rounded-lg bg-amber-50 p-3 dark:bg-amber-950/20">
                                                <span className="text-sm font-medium text-amber-800 dark:text-amber-200">
                                                    {t('visits.show.patientGuidance')}
                                                </span>
                                                <p className="mt-1 text-sm text-amber-900 dark:text-amber-100">
                                                    {
                                                        prescription.patient_guidance
                                                    }
                                                </p>
                                            </div>
                                        )}
                                        {prescription.items.length > 0 && (
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-sm">
                                                    <thead className="border-b bg-muted/50">
                                                        <tr>
                                                            <th className="px-3 py-2 text-left font-medium">
                                                                {t('visits.show.medicineHeader')}
                                                            </th>
                                                            <th className="px-3 py-2 text-left font-medium">
                                                                {t('visits.show.dosageHeader')}
                                                            </th>
                                                            <th className="px-3 py-2 text-left font-medium">
                                                                {t('visits.show.durationHeader')}
                                                            </th>
                                                            <th className="px-3 py-2 text-left font-medium">
                                                                {t('visits.show.notesHeader')}
                                                            </th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {prescription.items.map(
                                                            (item) => (
                                                                <tr
                                                                    key={
                                                                        item.id
                                                                    }
                                                                    className="border-b last:border-0"
                                                                >
                                                                    <td className="px-3 py-2">
                                                                        {item
                                                                            .medicine
                                                                            ?.name ??
                                                                            t('visits.show.unknown')}{' '}
                                                                        (
                                                                        {
                                                                            item.quantity
                                                                        }{' '}
                                                                        {item
                                                                            .medicine
                                                                            ?.unit ??
                                                                            ''}
                                                                        )
                                                                    </td>
                                                                    <td className="px-3 py-2">
                                                                        {
                                                                            item.dosage
                                                                        }
                                                                    </td>
                                                                    <td className="px-3 py-2">
                                                                        {
                                                                            item.duration
                                                                        }
                                                                    </td>
                                                                    <td className="px-3 py-2 text-muted-foreground">
                                                                        {item.instructions ??
                                                                            '-'}
                                                                    </td>
                                                                </tr>
                                                            ),
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>

                <div>
                    <h2 className="mb-4 text-lg font-semibold">{t('visits.show.labTests')}</h2>
                    {visit.lab_tests.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            {t('visits.show.noLabTests')}
                        </p>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {visit.lab_tests.map((test) => (
                                <Card
                                    key={test.id}
                                    className="border-none shadow-card"
                                >
                                    <CardHeader>
                                        <div className="flex items-center justify-between">
                                            <CardTitle className="text-base">
                                                {test.name}
                                            </CardTitle>
                                            {statusBadge(test.status, statusLabel(test.status))}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="grid gap-2">
                                        {test.notes && (
                                            <div>
                                                <span className="text-sm text-muted-foreground">
                                                    {t('visits.show.notes')}
                                                </span>
                                                <p>{test.notes}</p>
                                            </div>
                                        )}
                                        {test.result ? (
                                            <div>
                                                <span className="text-sm text-muted-foreground">
                                                    {t('visits.show.result')}
                                                </span>
                                                <p>
                                                    {test.result.result_value}
                                                </p>
                                                {test.result
                                                    .reference_range && (
                                                    <p className="text-xs text-muted-foreground">
                                                        {t('visits.show.ref')}:{' '}
                                                        {
                                                            test.result
                                                                .reference_range
                                                        }
                                                    </p>
                                                )}
                                                {test.result.technician && (
                                                    <p className="text-xs text-muted-foreground">
                                                        {t('visits.show.verifiedBy')}{' '}
                                                        {test.result.technician
                                                            ?.name ?? t('visits.show.unknown')}
                                                    </p>
                                                )}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-muted-foreground">
                                                {t('visits.show.resultPending')}
                                            </p>
                                        )}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>

                {visit.invoice && (
                    <Card className="border-none shadow-card">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className="flex items-center gap-2">
                                    <IconCash className="h-5 w-5 text-brand-600" />
                                    {t('visits.show.invoiceNumber')} #
                                    {visit.invoice.invoice_number}
                                </CardTitle>
                                {statusBadge(visit.invoice.status, statusLabel(visit.invoice.status))}
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="border-b bg-muted/50">
                                        <tr>
                                            <th className="px-3 py-2 text-left font-medium">
                                                {t('visits.show.item')}
                                            </th>
                                            <th className="px-3 py-2 text-right font-medium">
                                                {t('visits.show.total')}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {visit.invoice.items.map((item) => (
                                            <tr
                                                key={item.id}
                                                className="border-b last:border-0"
                                            >
                                                <td className="px-3 py-2">
                                                    {item.description}
                                                </td>
                                                <td className="px-3 py-2 text-right">
                                                    {formatCurrency(
                                                        item.total_price,
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="mt-4 flex justify-end">
                                <p className="font-semibold">
                                    {t('visits.show.total')}:{' '}
                                    {formatCurrency(visit.invoice.total_amount)}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}
