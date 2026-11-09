import { Form, Head } from '@inertiajs/react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useI18n } from '@/i18n';

interface Patient {
    id: number;
    full_name: string;
    first_name: string | null;
    last_name: string | null;
    phone: string | null;
    gender: string | null;
}

interface Props {
    patient: Patient;
}

export default function PatientsEdit({ patient }: Props) {
    const { t } = useI18n();

    return (
        <>
            <Head title={`${t('patients.edit.title')} ${patient.full_name}`} />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        {t('patients.edit.title')}
                    </h1>
                    <p className="text-muted-foreground">
                        {t('patients.edit.description')}
                    </p>
                </div>

                <Form
                    method="post"
                    action={`/patients/${patient.id}`}
                    data={{ _method: 'put' }}
                    className="mx-auto w-full max-w-2xl"
                >
                    {({ processing, errors }) => (
                        <Card>
                            <CardHeader>
                                <CardTitle>{t('patients.create.patientInfo')}</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4">
                                <input
                                    type="hidden"
                                    name="_method"
                                    value="put"
                                />

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="grid gap-2">
                                        <Label htmlFor="first_name">
                                            {t('patients.create.firstName')}
                                        </Label>
                                        <Input
                                            id="first_name"
                                            name="first_name"
                                            defaultValue={
                                                patient.first_name ?? ''
                                            }
                                            required
                                        />
                                        {errors.first_name && (
                                            <p className="text-sm text-red-600">
                                                {errors.first_name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="last_name">
                                            {t('patients.create.lastName')}
                                        </Label>
                                        <Input
                                            id="last_name"
                                            name="last_name"
                                            defaultValue={
                                                patient.last_name ?? ''
                                            }
                                            required
                                        />
                                        {errors.last_name && (
                                            <p className="text-sm text-red-600">
                                                {errors.last_name}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="phone">{t('patients.phone')}</Label>
                                    <Input
                                        id="phone"
                                        name="phone"
                                        defaultValue={patient.phone ?? ''}
                                    />
                                    {errors.phone && (
                                        <p className="text-sm text-red-600">
                                            {errors.phone}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="gender">{t('patients.create.gender')}</Label>
                                    <select
                                        id="gender"
                                        name="gender"
                                        defaultValue={patient.gender ?? ''}
                                        className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                                    >
                                        <option value="">{t('patients.create.select')}</option>
                                        <option value="male">{t('patients.create.male')}</option>
                                        <option value="female">{t('patients.create.female')}</option>
                                        <option value="other">{t('patients.create.other')}</option>
                                    </select>
                                    {errors.gender && (
                                        <p className="text-sm text-red-600">
                                            {errors.gender}
                                        </p>
                                    )}
                                </div>

                                <Button type="submit" disabled={processing}>
                                    {t('patients.edit.update')}
                                </Button>
                            </CardContent>
                        </Card>
                    )}
                </Form>
            </div>
        </>
    );
}
