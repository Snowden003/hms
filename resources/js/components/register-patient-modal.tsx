import { useForm, usePage } from '@inertiajs/react';
import {
    IconAlertCircle,
    IconCoin,
    IconFlask,
    IconSparkles,
    IconStethoscope,
    IconUser,
    IconUserPlus,
} from '@tabler/icons-react';
import { useEffect, useMemo } from 'react';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useI18n } from '@/i18n';
import { cn, formatCurrency } from '@/lib/utils';
import { store as storePatientRoute } from '@/routes/patients';

export interface DoctorOption {
    id: number;
    name: string;
    specialty?: string | null;
    consultation_fee: number | null;
}

interface RegisterPatientModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    doctors?: DoctorOption[];
    onSuccess?: () => void;
}

export function RegisterPatientModal({
    open,
    onOpenChange,
    doctors: doctorsProp,
    onSuccess,
}: RegisterPatientModalProps) {
    const { t, dir } = useI18n();
    const isRtl = dir === 'rtl';
    const pageProps = usePage().props as { doctors?: DoctorOption[] };
    const doctors = doctorsProp ?? pageProps.doctors ?? [];

    const { data, setData, post, processing, errors, reset } = useForm({
        first_name: '',
        last_name: '',
        phone: '',
        gender: '',
        service_type: 'doctor_visit',
        doctor_id: '',
        fee: '',
        is_paid: false,
        paid_amount: '',
    });

    const selectedDoctor = useMemo(() => {
        if (!data.doctor_id) {
            return null;
        }

        return (
            doctors.find((doctor) => String(doctor.id) === data.doctor_id) ?? null
        );
    }, [data.doctor_id, doctors]);

    // Auto-update fee when doctor is selected
    useEffect(() => {
        if (
            data.service_type === 'doctor_visit' &&
            selectedDoctor?.consultation_fee
        ) {
            setData('fee', String(selectedDoctor.consultation_fee));
        }
    }, [data.service_type, selectedDoctor]);

    // Auto-update paid_amount when is_paid is checked
    useEffect(() => {
        if (data.is_paid) {
            setData('paid_amount', data.fee || '0');
        }
    }, [data.is_paid, data.fee]);

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post(storePatientRoute.url(), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onOpenChange(false);
                onSuccess?.();
            },
        });
    }

    const serviceTypes = [
        {
            value: 'doctor_visit',
            label: t('patients.create.doctorVisit'),
            icon: IconStethoscope,
            color: 'text-sky-500',
            activeBg: 'border-sky-500 bg-sky-500/10 text-sky-600 dark:text-sky-400',
        },
        {
            value: 'emergency',
            label: t('patients.create.emergency'),
            icon: IconAlertCircle,
            color: 'text-rose-500',
            activeBg: 'border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400',
        },
        {
            value: 'laboratory',
            label: t('patients.create.laboratory'),
            icon: IconFlask,
            color: 'text-purple-500',
            activeBg: 'border-purple-500 bg-purple-500/10 text-purple-600 dark:text-purple-400',
        },
    ];

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl rounded-3xl border border-white/60 bg-white/95 p-6 shadow-2xl backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/95 sm:p-8">
                {/* Top specular highlight reflection line */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent dark:via-white/20" />

                <DialogHeader className="space-y-1.5 pb-2 text-start">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-600 text-white shadow-md shadow-sky-500/25 ring-1 ring-white/30">
                            <IconUserPlus className="h-6 w-6" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl font-black tracking-tight text-foreground sm:text-2xl">
                                {t('patients.create.title')}
                            </DialogTitle>
                            <DialogDescription className="text-xs text-muted-foreground sm:text-sm">
                                {t('patients.create.description')}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 pt-2">
                    {/* SECTION 1: Patient Basic Info */}
                    <div className="rounded-2xl border border-white/60 bg-white/60 p-4 shadow-xs backdrop-blur-xl dark:border-white/10 dark:bg-slate-800/60">
                        <div className="mb-3 flex items-center gap-2">
                            <IconUser className="h-4 w-4 text-sky-500" />
                            <h3 className="text-sm font-bold text-foreground">
                                {t('patients.create.patientInfo')}
                            </h3>
                        </div>

                        <div className="grid gap-3.5 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="patient-first-name" className="text-xs font-semibold">
                                    {t('patients.create.firstName')} *
                                </Label>
                                <Input
                                    id="patient-first-name"
                                    value={data.first_name}
                                    onChange={(e) => setData('first_name', e.target.value)}
                                    placeholder={isRtl ? 'مثال: احمد' : 'e.g. John'}
                                    required
                                    className="rounded-xl border-white/50 bg-white/80 backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/70"
                                />
                                {errors.first_name && (
                                    <p className="text-xs text-destructive">{errors.first_name}</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="patient-last-name" className="text-xs font-semibold">
                                    {t('patients.create.lastName')} *
                                </Label>
                                <Input
                                    id="patient-last-name"
                                    value={data.last_name}
                                    onChange={(e) => setData('last_name', e.target.value)}
                                    placeholder={isRtl ? 'مثال: احمدی' : 'e.g. Doe'}
                                    required
                                    className="rounded-xl border-white/50 bg-white/80 backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/70"
                                />
                                {errors.last_name && (
                                    <p className="text-xs text-destructive">{errors.last_name}</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="patient-phone" className="text-xs font-semibold">
                                    {t('patients.phone')}
                                </Label>
                                <Input
                                    id="patient-phone"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    placeholder="0700000000"
                                    className="rounded-xl border-white/50 bg-white/80 font-mono text-xs backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/70"
                                />
                                {errors.phone && (
                                    <p className="text-xs text-destructive">{errors.phone}</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="patient-gender" className="text-xs font-semibold">
                                    {t('patients.create.gender')}
                                </Label>
                                <Select
                                    value={data.gender}
                                    onValueChange={(val) => setData('gender', val)}
                                >
                                    <SelectTrigger id="patient-gender" className="rounded-xl border-white/50 bg-white/80 backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/70">
                                        <SelectValue placeholder={t('patients.create.select')} />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl">
                                        <SelectItem value="male">{t('patients.create.male')}</SelectItem>
                                        <SelectItem value="female">{t('patients.create.female')}</SelectItem>
                                        <SelectItem value="other">{t('patients.create.other')}</SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors.gender && (
                                    <p className="text-xs text-destructive">{errors.gender}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* SECTION 2: Service & Department Routing */}
                    <div className="rounded-2xl border border-white/60 bg-white/60 p-4 shadow-xs backdrop-blur-xl dark:border-white/10 dark:bg-slate-800/60">
                        <div className="mb-3 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <IconStethoscope className="h-4 w-4 text-blue-500" />
                                <h3 className="text-sm font-bold text-foreground">
                                    {t('patients.create.serviceRouting')}
                                </h3>
                            </div>
                            <span className="text-[11px] text-muted-foreground">
                                {t('patients.create.serviceRoutingDescription')}
                            </span>
                        </div>

                        {/* Service Type Selection Cards */}
                        <div className="grid gap-2.5 sm:grid-cols-3">
                            {serviceTypes.map((type) => {
                                const Icon = type.icon;
                                const isSelected = data.service_type === type.value;

                                return (
                                    <button
                                        key={type.value}
                                        type="button"
                                        onClick={() => {
                                            setData('service_type', type.value);
                                            setData('doctor_id', '');
                                            setData('fee', '');
                                        }}
                                        className={cn(
                                            'relative flex flex-col items-center justify-center gap-2 rounded-2xl border p-3.5 text-xs font-bold transition-all duration-200',
                                            isSelected
                                                ? cn(type.activeBg, 'shadow-md ring-2 ring-primary/20 scale-[1.02]')
                                                : 'border-border/60 bg-white/50 text-muted-foreground hover:bg-white dark:bg-slate-800/50 hover:scale-[1.01]'
                                        )}
                                    >
                                        <Icon className={cn('h-5 w-5', type.color)} />
                                        <span>{type.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                        {errors.service_type && (
                            <p className="mt-2 text-xs text-destructive">{errors.service_type}</p>
                        )}

                        {/* Doctor Selection (If Doctor Visit) */}
                        {data.service_type === 'doctor_visit' && (
                            <div className="mt-4 space-y-1.5 animate-fade-in-up">
                                <Label htmlFor="patient-doctor-select" className="text-xs font-semibold">
                                    {t('patients.create.doctor')} *
                                </Label>
                                <Select
                                    value={data.doctor_id}
                                    onValueChange={(val) => setData('doctor_id', val)}
                                >
                                    <SelectTrigger id="patient-doctor-select" className="rounded-xl border-white/50 bg-white/80 backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/70">
                                        <SelectValue placeholder={t('patients.create.selectDoctor')} />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl">
                                        {doctors.map((doc) => (
                                            <SelectItem key={doc.id} value={String(doc.id)}>
                                                {doc.name}{' '}
                                                {doc.consultation_fee
                                                    ? `(${formatCurrency(doc.consultation_fee)})`
                                                    : ''}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.doctor_id && (
                                    <p className="text-xs text-destructive">{errors.doctor_id}</p>
                                )}
                            </div>
                        )}

                        {/* Laboratory Notice */}
                        {data.service_type === 'laboratory' && (
                            <div className="mt-4 flex items-center gap-2 rounded-xl border border-purple-500/30 bg-purple-500/10 p-3 text-xs font-medium text-purple-700 dark:text-purple-300 animate-fade-in-up">
                                <IconFlask className="h-4 w-4 shrink-0 text-purple-500" />
                                <span>{t('patients.create.labNotification')}</span>
                            </div>
                        )}

                        {/* Emergency Notice */}
                        {data.service_type === 'emergency' && (
                            <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-medium text-rose-700 dark:text-rose-300 animate-fade-in-up">
                                <IconAlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
                                <span>{t('patients.create.emergencyNotice')}</span>
                            </div>
                        )}

                        {/* Consultation Fee */}
                        <div className="mt-4 space-y-1.5">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="patient-fee" className="text-xs font-semibold">
                                    {t('patients.create.fee')} *
                                </Label>
                                {selectedDoctor && (
                                    <span className="text-[11px] text-muted-foreground">
                                        {t('patients.create.defaultFee', { name: selectedDoctor.name })}
                                    </span>
                                )}
                            </div>
                            <Input
                                id="patient-fee"
                                type="number"
                                min="0"
                                step="0.01"
                                value={data.fee}
                                onChange={(e) => setData('fee', e.target.value)}
                                placeholder="500"
                                required
                                className="rounded-xl border-white/50 bg-white/80 font-mono text-sm backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/70"
                            />
                            {errors.fee && (
                                <p className="text-xs text-destructive">{errors.fee}</p>
                            )}
                        </div>
                    </div>

                    {/* SECTION 3: Payment & Cashier */}
                    <div className="rounded-2xl border border-white/60 bg-white/60 p-4 shadow-xs backdrop-blur-xl dark:border-white/10 dark:bg-slate-800/60">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <IconCoin className="h-4 w-4 text-emerald-500" />
                                <h3 className="text-sm font-bold text-foreground">
                                    {t('patients.create.payment')}
                                </h3>
                            </div>
                            <span className="text-[11px] text-muted-foreground">
                                {t('patients.create.paymentDescription')}
                            </span>
                        </div>

                        <div className="mt-3.5 flex items-center gap-3 rounded-xl border border-border/40 bg-white/70 p-3 dark:bg-slate-900/60">
                            <Checkbox
                                id="is_paid_checkbox"
                                checked={data.is_paid}
                                onCheckedChange={(checked) => setData('is_paid', checked === true)}
                                className="rounded-md"
                            />
                            <Label
                                htmlFor="is_paid_checkbox"
                                className="cursor-pointer text-xs font-bold text-foreground"
                            >
                                {t('patients.create.paymentReceived')}
                            </Label>
                        </div>

                        {data.is_paid && (
                            <div className="mt-3.5 space-y-1.5 animate-fade-in-up">
                                <Label htmlFor="paid_amount_input" className="text-xs font-semibold">
                                    {t('patients.create.paidAmount')} *
                                </Label>
                                <Input
                                    id="paid_amount_input"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={data.paid_amount}
                                    onChange={(e) => setData('paid_amount', e.target.value)}
                                    placeholder={data.fee || '500'}
                                    className="rounded-xl border-white/50 bg-white/80 font-mono text-sm backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/70"
                                />
                                {errors.paid_amount && (
                                    <p className="text-xs text-destructive">{errors.paid_amount}</p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end gap-3 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            className="rounded-xl border-white/50 bg-white/70 hover:bg-white dark:border-white/10 dark:bg-slate-800/70"
                        >
                            {t('common.cancel')}
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="rounded-xl bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 px-6 font-bold text-white shadow-md shadow-sky-500/25 ring-1 ring-white/30 hover:scale-[1.02] transition-all"
                        >
                            <IconSparkles className="me-1.5 h-4 w-4" />
                            {t('patients.register')}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
