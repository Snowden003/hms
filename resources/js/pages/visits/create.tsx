import { Form, Head } from '@inertiajs/react';

import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useI18n } from '@/i18n';

interface Patient {
    id: number;
    full_name: string;
}

interface Doctor {
    id: number;
    name: string;
}

interface Props {
    patients: Patient[];
    doctors: Doctor[];
    preselectedPatientId?: number;
}

export default function VisitsCreate({
    patients,
    doctors,
    preselectedPatientId,
}: Props) {
    const { t } = useI18n();

    return (
        <>
            <Head title={t('visits.create.title')} />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        {t('visits.create.title')}
                    </h1>
                    <p className="text-muted-foreground">
                        {t('visits.create.description')}
                    </p>
                </div>

                <Form
                    method="post"
                    action="/visits"
                    className="mx-auto w-full max-w-2xl"
                >
                    {({ processing, errors }) => (
                        <Card>
                            <CardHeader>
                                <CardTitle>{t('visits.create.details')}</CardTitle>
                                <CardDescription>
                                    {t('visits.create.detailsDescription')}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="patient_id">{t('visits.patient')}</Label>
                                    <select
                                        id="patient_id"
                                        name="patient_id"
                                        defaultValue={preselectedPatientId}
                                        required
                                        className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                                    >
                                        <option value="">{t('visits.create.selectPatient')}</option>
                                        {patients.map((patient) => (
                                            <option
                                                key={patient.id}
                                                value={patient.id}
                                            >
                                                {patient.full_name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.patient_id && (
                                        <p className="text-sm text-red-600">
                                            {errors.patient_id}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="doctor_id">{t('visits.doctor')}</Label>
                                    <select
                                        id="doctor_id"
                                        name="doctor_id"
                                        className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                                    >
                                        <option value="">{t('visits.create.selectDoctor')}</option>
                                        {doctors.map((doctor) => (
                                            <option
                                                key={doctor.id}
                                                value={doctor.id}
                                            >
                                                {doctor.name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.doctor_id && (
                                        <p className="text-sm text-red-600">
                                            {errors.doctor_id}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="complaint">
                                        {t('visits.create.chiefComplaint')}
                                    </Label>
                                    <Input id="complaint" name="complaint" />
                                    {errors.complaint && (
                                        <p className="text-sm text-red-600">
                                            {errors.complaint}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="notes">{t('visits.create.notes')}</Label>
                                    <Input id="notes" name="notes" />
                                    {errors.notes && (
                                        <p className="text-sm text-red-600">
                                            {errors.notes}
                                        </p>
                                    )}
                                </div>

                                <Button type="submit" disabled={processing}>
                                    {t('visits.create.checkIn')}
                                </Button>
                            </CardContent>
                        </Card>
                    )}
                </Form>
            </div>
        </>
    );
}
