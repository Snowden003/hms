import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';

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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { StatusBadge } from '@/components/ui/status-badge';

interface Patient {
    id: number;
    full_name: string;
    phone: string | null;
}

interface Visit {
    id: number;
    patient_id: number;
    patient: { full_name: string };
    status: string;
    checked_in_at: string | null;
    created_at: string;
}

interface Props {
    patients: Patient[];
    visits: Visit[];
    preselectedVisitId?: number;
}

function formatVisitDate(visit: Visit): string {
    const date = visit.checked_in_at
        ? new Date(visit.checked_in_at)
        : new Date(visit.created_at);

    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function LabTestsCreate({
    patients,
    visits,
    preselectedVisitId,
}: Props) {
    const initialPatientId = preselectedVisitId
        ? visits.find((visit) => visit.id === preselectedVisitId)?.patient_id
        : undefined;

    const [selectedPatientId, setSelectedPatientId] = useState<string>(
        initialPatientId ? String(initialPatientId) : '',
    );

    const [selectedVisitId, setSelectedVisitId] = useState<string>(
        preselectedVisitId ? String(preselectedVisitId) : '',
    );

    const filteredVisits = selectedPatientId
        ? visits.filter(
              (visit) => visit.patient_id === Number(selectedPatientId),
          )
        : [];

    const handlePatientChange = (value: string) => {
        setSelectedPatientId(value);
        setSelectedVisitId('');
    };

    return (
        <>
            <Head title="New Lab Test" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        New Lab Test
                    </h1>
                    <p className="text-muted-foreground">
                        Request a laboratory examination for a patient.
                    </p>
                </div>

                <Form
                    method="post"
                    action="/lab-tests"
                    className="mx-auto w-full max-w-2xl"
                >
                    {({ processing, errors }) => (
                        <Card>
                            <CardHeader>
                                <CardTitle>Lab Test Request</CardTitle>
                                <CardDescription>
                                    Choose the patient and their visit, then
                                    enter the test details.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-6">
                                <div className="grid gap-6 rounded-xl border bg-muted/30 p-4 sm:p-5">
                                    <div className="grid gap-3">
                                        <div className="space-y-1">
                                            <Label htmlFor="patient_id">
                                                Patient
                                            </Label>
                                            <p className="text-xs text-muted-foreground">
                                                Select a registered patient from
                                                the system.
                                            </p>
                                        </div>
                                        <Select
                                            value={selectedPatientId}
                                            onValueChange={handlePatientChange}
                                        >
                                            <SelectTrigger
                                                id="patient_id"
                                                className="bg-background"
                                            >
                                                <SelectValue placeholder="Select a patient" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {patients.map((patient) => (
                                                    <SelectItem
                                                        key={patient.id}
                                                        value={String(
                                                            patient.id,
                                                        )}
                                                        textValue={
                                                            patient.full_name
                                                        }
                                                    >
                                                        {patient.full_name}
                                                        {patient.phone && (
                                                            <span className="ml-2 text-xs text-muted-foreground">
                                                                (
                                                                {patient.phone}
                                                                )
                                                            </span>
                                                        )}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {patients.length === 0 && (
                                            <p className="text-sm text-muted-foreground">
                                                No registered patients found.
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid gap-3">
                                        <div className="flex items-center justify-between">
                                            <div className="space-y-1">
                                                <Label htmlFor="visit_id">
                                                    Visit
                                                </Label>
                                                <p className="text-xs text-muted-foreground">
                                                    Pick the visit to attach the
                                                    lab order to.
                                                </p>
                                            </div>
                                            {selectedPatientId &&
                                                filteredVisits.length > 0 && (
                                                    <span className="text-xs text-muted-foreground">
                                                        {filteredVisits.length}
                                                        {' visit'}
                                                        {filteredVisits.length !==
                                                            1 && 's'}
                                                    </span>
                                                )}
                                        </div>
                                        <input
                                            type="hidden"
                                            name="visit_id"
                                            value={selectedVisitId}
                                        />
                                        <Select
                                            value={selectedVisitId}
                                            onValueChange={setSelectedVisitId}
                                            disabled={
                                                !selectedPatientId ||
                                                filteredVisits.length === 0
                                            }
                                        >
                                            <SelectTrigger
                                                id="visit_id"
                                                className="bg-background"
                                            >
                                                <SelectValue
                                                    placeholder={
                                                        selectedPatientId
                                                            ? filteredVisits.length ===
                                                                0
                                                                ? 'No visits for this patient'
                                                                : 'Select a visit'
                                                            : 'Select a patient first'
                                                    }
                                                />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {filteredVisits.map((visit) => (
                                                    <SelectItem
                                                        key={visit.id}
                                                        value={String(visit.id)}
                                                        textValue={`${formatVisitDate(visit)} ${visit.status}`}
                                                    >
                                                        <div className="flex w-full items-center justify-between gap-4">
                                                            <span>
                                                                {formatVisitDate(
                                                                    visit,
                                                                )}
                                                            </span>
                                                            <StatusBadge
                                                                status={
                                                                    visit.status
                                                                }
                                                            />
                                                        </div>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {selectedPatientId &&
                                            filteredVisits.length === 0 && (
                                                <p className="text-sm text-muted-foreground">
                                                    No visits found for this
                                                    patient.
                                                </p>
                                            )}
                                        {errors.visit_id && (
                                            <p className="text-sm text-red-600">
                                                {errors.visit_id}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="name">Test Name</Label>
                                    <Input id="name" name="name" required />
                                    {errors.name && (
                                        <p className="text-sm text-red-600">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="priority">Priority</Label>
                                    <select
                                        id="priority"
                                        name="priority"
                                        className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                                    >
                                        <option value="normal">Normal</option>
                                        <option value="urgent">Urgent</option>
                                    </select>
                                    {errors.priority && (
                                        <p className="text-sm text-red-600">
                                            {errors.priority}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="notes">Notes</Label>
                                    <Input id="notes" name="notes" />
                                    {errors.notes && (
                                        <p className="text-sm text-red-600">
                                            {errors.notes}
                                        </p>
                                    )}
                                </div>

                                <Button type="submit" disabled={processing}>
                                    Request Test
                                </Button>
                            </CardContent>
                        </Card>
                    )}
                </Form>
            </div>
        </>
    );
}
