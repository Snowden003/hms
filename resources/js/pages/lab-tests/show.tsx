import { Form, Head, Link, useForm, usePage } from '@inertiajs/react';
import { useMemo } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { sendToReception as sendToReceptionRoute } from '@/routes/lab-tests';

interface LabResult {
    result: string;
    remarks: string | null;
    reported_at: string;
    technician: { name: string };
}

interface LabTest {
    id: number;
    name: string;
    status: string;
    priority: string;
    notes: string | null;
    visit: {
        patient: { full_name: string };
    };
    doctor: { name: string };
    result: LabResult | null;
    invoice_id: number | null;
    invoice: {
        id: number;
        invoice_number: string;
        total_amount: string;
        status: string;
    } | null;
}

interface Props {
    labTest: LabTest;
}

function statusBadge(status: string) {
    switch (status) {
        case 'completed':
            return <Badge variant="default">Completed</Badge>;
        case 'in-progress':
            return <Badge variant="secondary">In Progress</Badge>;
        case 'pending':
            return <Badge variant="outline">Pending</Badge>;
        default:
            return <Badge variant="outline">{status}</Badge>;
    }
}

export default function LabTestsShow({ labTest }: Props) {
    const { auth } = usePage().props;
    const userRole = auth.user?.role as string | undefined;
    const canManage = useMemo(
        () => userRole === 'doctor' || userRole === 'lab_technician' || userRole === 'admin',
        [userRole],
    );
    const canRecordResult = useMemo(
        () => userRole === 'lab_technician' || userRole === 'admin',
        [userRole],
    );

    const {
        data,
        setData,
        post,
        processing,
        errors,
        reset,
    } = useForm({
        amount: '',
    });

    function handleSendToReception(e: React.FormEvent) {
        e.preventDefault();
        post(sendToReceptionRoute.url(labTest.id), {
            onSuccess: () => {
                reset();
            },
        });
    }

    return (
        <>
            <Head title={`Lab Test #${labTest.id}`} />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Lab Test #{labTest.id}
                        </h1>
                        <p className="text-muted-foreground">
                            Laboratory test details.
                        </p>
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        {canManage && labTest.status === 'pending' && (
                            <Button asChild>
                                <Link
                                    href={`/lab-tests/${labTest.id}/status`}
                                    method="post"
                                    data={{ status: 'in-progress' }}
                                    as="button"
                                    type="button"
                                >
                                    Start Test
                                </Link>
                            </Button>
                        )}
                        {canManage && labTest.status === 'in-progress' && (
                            <Button asChild>
                                <Link
                                    href={`/lab-tests/${labTest.id}/status`}
                                    method="post"
                                    data={{ status: 'completed' }}
                                    as="button"
                                    type="button"
                                >
                                    Mark Completed
                                </Link>
                            </Button>
                        )}
                        {canManage && labTest.status === 'completed' && labTest.invoice === null && (
                            <form
                                onSubmit={handleSendToReception}
                                className="flex flex-col gap-2 sm:flex-row sm:items-center"
                            >
                                <div className="grid gap-1.5">
                                    <Label htmlFor="amount">Amount (AFN)</Label>
                                    <Input
                                        id="amount"
                                        type="number"
                                        min={0.01}
                                        step={0.01}
                                        value={data.amount}
                                        onChange={(e) =>
                                            setData('amount', e.target.value)
                                        }
                                        placeholder="e.g. 500"
                                        className="w-40"
                                    />
                                    {errors.amount && (
                                        <p className="text-sm text-red-600">
                                            {errors.amount}
                                        </p>
                                    )}
                                </div>
                                <Button type="submit" disabled={processing}>
                                    Send to Reception
                                </Button>
                            </form>
                        )}
                        {labTest.invoice !== null && (
                            <div className="text-sm">
                                <span className="text-muted-foreground">
                                    Invoice:
                                </span>{' '}
                                <Link
                                    href={`/invoices/${labTest.invoice.id}`}
                                    className="font-mono underline"
                                >
                                    {labTest.invoice.invoice_number}
                                </Link>
                                <span className="ml-2 text-muted-foreground">
                                    {labTest.invoice.total_amount} AFN
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Test Information</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-2 sm:grid-cols-2">
                        <div>
                            <span className="text-sm text-muted-foreground">
                                Patient
                            </span>
                            <p>{labTest.visit.patient.full_name}</p>
                        </div>
                        <div>
                            <span className="text-sm text-muted-foreground">
                                Doctor
                            </span>
                            <p>{labTest.doctor.name}</p>
                        </div>
                        <div>
                            <span className="text-sm text-muted-foreground">
                                Test
                            </span>
                            <p>{labTest.name}</p>
                        </div>
                        <div>
                            <span className="text-sm text-muted-foreground">
                                Status
                            </span>
                            <p>{statusBadge(labTest.status)}</p>
                        </div>
                        <div className="sm:col-span-2">
                            <span className="text-sm text-muted-foreground">
                                Notes
                            </span>
                            <p>{labTest.notes ?? '-'}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Result</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {labTest.result ? (
                            <div className="grid gap-2">
                                <div>
                                    <span className="text-sm text-muted-foreground">
                                        Result
                                    </span>
                                    <p className="whitespace-pre-line">
                                        {labTest.result.result}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-sm text-muted-foreground">
                                        Remarks
                                    </span>
                                    <p>{labTest.result.remarks ?? '-'}</p>
                                </div>
                                <div>
                                    <span className="text-sm text-muted-foreground">
                                        Reported By
                                    </span>
                                    <p>{labTest.result.technician.name}</p>
                                </div>
                            </div>
                        ) : canRecordResult ? (
                            <>
                                <p className="mb-4 text-muted-foreground">
                                    No result recorded yet.
                                </p>
                                <Form
                                    method="post"
                                    action={`/lab-tests/${labTest.id}/result`}
                                >
                                    {({ processing, errors }) => (
                                        <div className="grid gap-4">
                                            <div className="grid gap-2">
                                                <Label htmlFor="result">
                                                    Result
                                                </Label>
                                                <Input
                                                    id="result"
                                                    name="result"
                                                    required
                                                />
                                                {errors.result && (
                                                    <p className="text-sm text-red-600">
                                                        {errors.result}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="remarks">
                                                    Remarks
                                                </Label>
                                                <Input
                                                    id="remarks"
                                                    name="remarks"
                                                />
                                                {errors.remarks && (
                                                    <p className="text-sm text-red-600">
                                                        {errors.remarks}
                                                    </p>
                                                )}
                                            </div>
                                            <Button
                                                type="submit"
                                                disabled={processing}
                                            >
                                                Record Result
                                            </Button>
                                        </div>
                                    )}
                                </Form>
                            </>
                        ) : (
                            <p className="text-muted-foreground">
                                No result recorded yet.
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
