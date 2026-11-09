import { Form, Head } from '@inertiajs/react';
import { IconPill } from '@tabler/icons-react';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { MedicineSearchInput } from '@/components/medicine-search-input';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface Visit {
    id: number;
    patient: { full_name: string };
}

interface Medicine {
    id: number;
    name: string;
    code: string;
    unit: string;
    stock_quantity: number;
}

interface Props {
    visits: Visit[];
    medicines: Medicine[];
    preselectedVisitId?: number;
}

export default function PrescriptionsCreate({
    visits,
    medicines,
    preselectedVisitId,
}: Props) {
    const [items, setItems] = useState([
        {
            medicine_id: '',
            quantity: '',
            dosage: '',
            duration: '',
            instructions: '',
        },
    ]);
    const [sendToPharmacy, setSendToPharmacy] = useState(false);
    const [selectedMedicines, setSelectedMedicines] = useState<
        Record<number, Medicine | null>
    >({});

    const addItem = () => {
        setItems([
            ...items,
            {
                medicine_id: '',
                quantity: '',
                dosage: '',
                duration: '',
                instructions: '',
            },
        ]);
    };

    const removeItem = (index: number) => {
        const next = items.filter((_, i) => i !== index);
        setItems(next);
        setSelectedMedicines((prev) => {
            const updated = { ...prev };
            delete updated[index];

            return updated;
        });
    };

    const updateItem = (index: number, field: string, value: string) => {
        const next = [...items];
        next[index] = { ...next[index], [field]: value };
        setItems(next);
    };

    const selectMedicine = (index: number, medicine: Medicine) => {
        updateItem(index, 'medicine_id', String(medicine.id));
        setSelectedMedicines((prev) => ({ ...prev, [index]: medicine }));
    };

    const clearMedicine = (index: number) => {
        updateItem(index, 'medicine_id', '');
        setSelectedMedicines((prev) => {
            const updated = { ...prev };
            delete updated[index];

            return updated;
        });
    };

    return (
        <>
            <Head title="Write Prescription" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Write Prescription
                    </h1>
                    <p className="text-muted-foreground">
                        Create a prescription for a patient visit.
                    </p>
                </div>

                <Form
                    method="post"
                    action="/prescriptions"
                    className="mx-auto w-full max-w-3xl"
                    onSuccess={() => {
                        toast.success('Prescription saved successfully.');
                        setItems([
                            {
                                medicine_id: '',
                                quantity: '',
                                dosage: '',
                                duration: '',
                                instructions: '',
                            },
                        ]);
                        setSelectedMedicines({});
                        setSendToPharmacy(false);
                    }}
                    onError={() =>
                        toast.error(
                            'Failed to save prescription. Please check the form.',
                        )
                    }
                >
                    {({ processing, errors }) => (
                        <Card className="border-none shadow-card">
                            <CardHeader className="pb-4">
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <IconPill className="h-5 w-5 text-brand-600" />
                                    Prescription Details
                                </CardTitle>
                                <CardDescription>
                                    Select the visit and add medicines.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-6">
                                <div className="grid gap-2">
                                    <Label htmlFor="visit_id">Visit</Label>
                                    <select
                                        id="visit_id"
                                        name="visit_id"
                                        defaultValue={preselectedVisitId}
                                        required
                                        className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                                    >
                                        <option value="">Select visit</option>
                                        {visits.map((visit) => (
                                            <option
                                                key={visit.id}
                                                value={visit.id}
                                            >
                                                {visit.patient.full_name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.visit_id && (
                                        <p className="text-sm text-red-600">
                                            {errors.visit_id}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-4">
                                    <div className="flex items-center justify-between">
                                        <Label>Medicines</Label>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={addItem}
                                        >
                                            <Plus className="mr-1 h-4 w-4" />
                                            Add Medicine
                                        </Button>
                                    </div>

                                    {errors.items && (
                                        <p className="text-sm text-red-600">
                                            {errors.items}
                                        </p>
                                    )}

                                    {items.map((item, index) => (
                                        <div
                                            key={index}
                                            className="relative rounded-xl border border-border p-4"
                                        >
                                            <div className="mb-3 flex items-center justify-between">
                                                <span className="text-sm font-medium text-muted-foreground">
                                                    Medicine #{index + 1}
                                                </span>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() =>
                                                        removeItem(index)
                                                    }
                                                    disabled={
                                                        items.length === 1
                                                    }
                                                    className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>

                                            <div className="grid gap-4 sm:grid-cols-4">
                                                <div className="grid gap-2 sm:col-span-2">
                                                    <Label>Medicine</Label>
                                                    <MedicineSearchInput
                                                        medicines={medicines}
                                                        selected={
                                                            selectedMedicines[
                                                                index
                                                            ] ?? null
                                                        }
                                                        onSelect={(
                                                            medicine,
                                                        ) => {
                                                            if (medicine) {
                                                                selectMedicine(
                                                                    index,
                                                                    medicine,
                                                                );
                                                            } else {
                                                                clearMedicine(
                                                                    index,
                                                                );
                                                            }
                                                        }}
                                                        placeholder="Search medicines..."
                                                    />
                                                    <input
                                                        type="hidden"
                                                        name={`items[${index}][medicine_id]`}
                                                        value={item.medicine_id}
                                                    />
                                                </div>

                                                <div className="grid gap-2">
                                                    <Label
                                                        htmlFor={`quantity_${index}`}
                                                    >
                                                        Quantity
                                                    </Label>
                                                    <Input
                                                        id={`quantity_${index}`}
                                                        name={`items[${index}][quantity]`}
                                                        type="number"
                                                        step="0.01"
                                                        value={item.quantity}
                                                        onChange={(e) =>
                                                            updateItem(
                                                                index,
                                                                'quantity',
                                                                e.target.value,
                                                            )
                                                        }
                                                        required
                                                    />
                                                </div>

                                                <div className="grid gap-2">
                                                    <Label
                                                        htmlFor={`dosage_${index}`}
                                                    >
                                                        Dosage
                                                    </Label>
                                                    <Input
                                                        id={`dosage_${index}`}
                                                        name={`items[${index}][dosage]`}
                                                        value={item.dosage}
                                                        onChange={(e) =>
                                                            updateItem(
                                                                index,
                                                                'dosage',
                                                                e.target.value,
                                                            )
                                                        }
                                                        required
                                                    />
                                                </div>

                                                <div className="grid gap-2">
                                                    <Label
                                                        htmlFor={`duration_${index}`}
                                                    >
                                                        Duration
                                                    </Label>
                                                    <Input
                                                        id={`duration_${index}`}
                                                        name={`items[${index}][duration]`}
                                                        value={item.duration}
                                                        onChange={(e) =>
                                                            updateItem(
                                                                index,
                                                                'duration',
                                                                e.target.value,
                                                            )
                                                        }
                                                        required
                                                    />
                                                </div>

                                                <div className="grid gap-2 sm:col-span-4">
                                                    <Label
                                                        htmlFor={`instructions_${index}`}
                                                    >
                                                        Notes for this medicine
                                                    </Label>
                                                    <Input
                                                        id={`instructions_${index}`}
                                                        name={`items[${index}][instructions]`}
                                                        value={item.instructions}
                                                        onChange={(e) =>
                                                            updateItem(
                                                                index,
                                                                'instructions',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="Any special notes for the pharmacist..."
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="patient_guidance">
                                        Patient Guidance
                                    </Label>
                                    <Textarea
                                        id="patient_guidance"
                                        name="patient_guidance"
                                        rows={4}
                                        placeholder="Write general guidance, lifestyle advice, or follow-up instructions for the patient..."
                                    />
                                    {errors.patient_guidance && (
                                        <p className="text-sm text-red-600">
                                            {errors.patient_guidance}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="send_to_pharmacy"
                                        name="send_to_pharmacy"
                                        checked={sendToPharmacy}
                                        onCheckedChange={(checked) =>
                                            setSendToPharmacy(Boolean(checked))
                                        }
                                    />
                                    <Label
                                        htmlFor="send_to_pharmacy"
                                        className="font-normal"
                                    >
                                        Send to pharmacy immediately
                                    </Label>
                                </div>

                                <Button type="submit" disabled={processing}>
                                    Save Prescription
                                </Button>
                            </CardContent>
                        </Card>
                    )}
                </Form>
            </div>
        </>
    );
}
