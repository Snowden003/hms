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

interface Patient {
    id: number;
    full_name: string;
}

interface Doctor {
    id: number;
    name: string;
}

interface Visit {
    id: number;
    patient_id: number;
    doctor_id: number | null;
    status: string;
    complaint: string | null;
    notes: string | null;
    patient: Patient;
}

interface Props {
    visit: Visit;
    patients: Patient[];
    doctors: Doctor[];
}

export default function VisitsEdit({ visit, patients, doctors }: Props) {
    return (
        <>
            <Head title={`Edit Visit #${visit.id}`} />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Edit Visit #{visit.id}
                    </h1>
                    <p className="text-muted-foreground">
                        Update visit details.
                    </p>
                </div>

                <Form
                    method="post"
                    action={`/visits/${visit.id}`}
                    className="mx-auto w-full max-w-2xl"
                >
                    {({ processing, errors }) => (
                        <Card>
                            <CardHeader>
                                <CardTitle>Visit Details</CardTitle>
                                <CardDescription>
                                    Modify visit information.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-4">
                                <input
                                    type="hidden"
                                    name="_method"
                                    value="put"
                                />

                                <div className="grid gap-2">
                                    <Label htmlFor="patient_id">Patient</Label>
                                    <select
                                        id="patient_id"
                                        name="patient_id"
                                        defaultValue={visit.patient_id}
                                        required
                                        className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                                    >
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
                                    <Label htmlFor="doctor_id">Doctor</Label>
                                    <select
                                        id="doctor_id"
                                        name="doctor_id"
                                        defaultValue={visit.doctor_id ?? ''}
                                        className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                                    >
                                        <option value="">Unassigned</option>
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
                                    <Label htmlFor="status">Status</Label>
                                    <select
                                        id="status"
                                        name="status"
                                        defaultValue={visit.status}
                                        className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                                    >
                                        <option value="waiting">Waiting</option>
                                        <option value="in-progress">
                                            In Progress
                                        </option>
                                        <option value="completed">
                                            Completed
                                        </option>
                                        <option value="cancelled">
                                            Cancelled
                                        </option>
                                    </select>
                                    {errors.status && (
                                        <p className="text-sm text-red-600">
                                            {errors.status}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="complaint">
                                        Chief Complaint
                                    </Label>
                                    <Input
                                        id="complaint"
                                        name="complaint"
                                        defaultValue={visit.complaint ?? ''}
                                    />
                                    {errors.complaint && (
                                        <p className="text-sm text-red-600">
                                            {errors.complaint}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="notes">Notes</Label>
                                    <Input
                                        id="notes"
                                        name="notes"
                                        defaultValue={visit.notes ?? ''}
                                    />
                                    {errors.notes && (
                                        <p className="text-sm text-red-600">
                                            {errors.notes}
                                        </p>
                                    )}
                                </div>

                                <Button type="submit" disabled={processing}>
                                    Update Visit
                                </Button>
                            </CardContent>
                        </Card>
                    )}
                </Form>
            </div>
        </>
    );
}
