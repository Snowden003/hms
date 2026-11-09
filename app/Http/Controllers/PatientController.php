<?php

namespace App\Http\Controllers;

use App\Enums\InvoiceItemType;
use App\Enums\UserRole;
use App\Enums\VisitType;
use App\Http\Requests\StorePatientRequest;
use App\Models\Invoice;
use App\Models\LabTest;
use App\Models\Patient;
use App\Models\User;
use App\Models\Visit;
use App\Notifications\NewLabOrderNotification;
use App\Notifications\NewVisitNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\LaravelPdf\Facades\Pdf;

class PatientController extends Controller
{
    /**
     * Display a listing of patients.
     */
    public function index(Request $request): Response
    {
        $receiptInvoiceId = $request->session()->pull('receipt_invoice');
        $receiptUrl = null;

        if (is_int($receiptInvoiceId) || is_string($receiptInvoiceId)) {
            /** @var Invoice|null $receiptInvoice */
            $receiptInvoice = Invoice::find($receiptInvoiceId);
            $receiptUrl = $receiptInvoice !== null ? route('invoices.receipt', $receiptInvoice) : null;
        }

        return Inertia::render('patients/index', [
            'patients' => Patient::query()
                ->when($request->input('search'), function ($query, $search) {
                    $query->where('full_name', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                })
                ->latest()
                ->paginate(15)
                ->withQueryString(),
            'filters' => $request->only('search'),
            'receiptUrl' => $receiptUrl,
            'doctors' => User::where('role', UserRole::Doctor)
                ->orderBy('name')
                ->get(['id', 'name', 'consultation_fee']),
        ]);
    }

    /**
     * Show the form for creating a new patient (redirected to dashboard modal).
     */
    public function create(): RedirectResponse
    {
        return redirect()->route('dashboards.reception', ['register' => 1]);
    }

    /**
     * Store a newly created patient with visit, invoice, payment and receipt.
     */
    public function store(StorePatientRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        /** @var array<string, mixed> $result */
        $result = DB::transaction(function () use ($validated) {
            $patient = $this->createPatient($validated);
            $visit = $this->createVisit($validated, $patient);
            $invoice = $this->createInvoice($validated, $patient, $visit);
            $labTest = null;

            if ($this->isLaboratoryService($validated)) {
                $labTest = $this->createLabOrder($validated, $visit);
            }

            $this->sendNotifications($validated, $visit, $labTest);

            return [
                'patient' => $patient,
                'invoice' => $invoice,
            ];
        });

        /** @var Patient $patient */
        $patient = $result['patient'];

        /** @var Invoice $invoice */
        $invoice = $result['invoice'];

        $receiptInvoiceId = null;
        if ($invoice->status === 'paid') {
            try {
                $this->generateReceipt($invoice);
                $receiptInvoiceId = $invoice->id;
            } catch (\Throwable $e) {
                report($e);
            }
        }

        Inertia::flash('toast', [
            'type' => $invoice->status === 'paid' && $receiptInvoiceId === null ? 'warning' : 'success',
            'message' => $invoice->status === 'paid' && $receiptInvoiceId === null
                ? "Patient {$patient->full_name} registered, but receipt could not be generated."
                : "Patient {$patient->full_name} registered successfully.",
        ]);

        $redirect = redirect()->back(fallback: route('patients.index'));

        if ($receiptInvoiceId !== null) {
            $redirect->with('receipt_invoice', $receiptInvoiceId);
        }

        return $redirect;
    }

    /**
     * Display the specified patient with aggregated medical history timeline and records.
     */
    public function show(Patient $patient): Response
    {
        $patient->load([
            'visits' => fn ($q) => $q->latest('created_at'),
            'visits.doctor',
            'visits.prescriptions' => fn ($q) => $q->latest('created_at'),
            'visits.prescriptions.doctor',
            'visits.prescriptions.items.medicine',
            'visits.labTests' => fn ($q) => $q->latest('created_at'),
            'visits.labTests.doctor',
            'visits.labTests.result.technician',
        ]);

        $timeline = [];

        foreach ($patient->visits as $visit) {
            // Consultation event
            $timeline[] = [
                'type' => 'consultation',
                'id' => $visit->id,
                'date' => $visit->created_at?->toIso8601String(),
                'display_date' => $visit->created_at?->format('M d, Y h:i A'),
                'doctor_name' => $visit->doctor?->name,
                'doctor_specialty' => $visit->doctor?->specialty,
                'service_type' => $visit->service_type?->value,
                'status' => $visit->status,
                'complaint' => $visit->complaint,
                'diagnosis' => $visit->diagnosis,
                'notes' => $visit->notes,
                'treatment_plan' => $visit->treatment_plan,
                'vital_signs' => $visit->vital_signs,
            ];

            // Prescriptions from this visit
            foreach ($visit->prescriptions as $rx) {
                $timeline[] = [
                    'type' => 'prescription',
                    'id' => $rx->id,
                    'visit_id' => $visit->id,
                    'date' => $rx->created_at?->toIso8601String(),
                    'display_date' => $rx->created_at?->format('M d, Y h:i A'),
                    'doctor_name' => $rx->doctor?->name ?? $visit->doctor?->name,
                    'status' => $rx->status,
                    'guidance' => $rx->patient_guidance,
                    'items' => $rx->items->map(fn ($item) => [
                        'id' => $item->id,
                        'medicine_name' => $item->medicine?->name,
                        'dosage' => $item->dosage,
                        'frequency' => $item->frequency,
                        'duration' => $item->duration,
                        'instructions' => $item->instructions,
                    ]),
                ];
            }

            // Laboratory test orders from this visit
            foreach ($visit->labTests as $test) {
                $timeline[] = [
                    'type' => 'lab_test',
                    'id' => $test->id,
                    'visit_id' => $visit->id,
                    'date' => $test->created_at?->toIso8601String(),
                    'display_date' => $test->created_at?->format('M d, Y h:i A'),
                    'test_name' => $test->name,
                    'priority' => $test->priority,
                    'status' => $test->status,
                    'doctor_name' => $test->doctor?->name ?? $visit->doctor?->name,
                    'notes' => $test->notes,
                    'completed_at' => $test->completed_at?->format('M d, Y'),
                    'result' => $test->result ? [
                        'result' => $test->result->result,
                        'remarks' => $test->result->remarks,
                        'technician_name' => $test->result->technician?->name,
                        'reported_at' => $test->result->reported_at?->format('M d, Y h:i A'),
                    ] : null,
                ];
            }
        }

        // Sort all medical timeline events chronologically newest first
        usort($timeline, fn ($a, $b) => strcmp($b['date'] ?? '', $a['date'] ?? ''));

        // Extract latest vital signs from the most recent visit that has vitals
        $latestVitals = null;
        foreach ($patient->visits as $v) {
            if (! empty($v->vital_signs) && is_array($v->vital_signs)) {
                $latestVitals = $v->vital_signs;
                break;
            }
        }

        // Extract all unique past diagnoses
        $diagnoses = $patient->visits
            ->pluck('diagnosis')
            ->filter()
            ->unique()
            ->values()
            ->all();

        return Inertia::render('patients/show', [
            'patient' => $patient,
            'timeline' => $timeline,
            'latestVitals' => $latestVitals,
            'diagnoses' => $diagnoses,
            'summary' => [
                'total_visits' => $patient->visits->count(),
                'total_prescriptions' => $patient->visits->sum(fn ($v) => $v->prescriptions->count()),
                'total_lab_tests' => $patient->visits->sum(fn ($v) => $v->labTests->count()),
            ],
            'invoices' => $patient->invoices()->latest()->get(['id', 'invoice_number', 'total_amount', 'paid_amount', 'status', 'paid_at', 'created_at']),
        ]);
    }

    /**
     * Show the form for editing the specified patient.
     */
    public function edit(Patient $patient): Response
    {
        return Inertia::render('patients/edit', [
            'patient' => $patient,
        ]);
    }

    /**
     * Update the specified patient.
     */
    public function update(StorePatientRequest $request, Patient $patient): RedirectResponse
    {
        $validated = $request->validated();
        $validated['full_name'] = trim("{$validated['first_name']} {$validated['last_name']}");

        $patient->update($validated);

        return redirect()->route('patients.index')
            ->with('status', 'Patient updated successfully.');
    }

    /**
     * Remove the specified patient.
     */
    public function destroy(Patient $patient): RedirectResponse
    {
        $patient->delete();

        return redirect()->route('patients.index')
            ->with('status', 'Patient deleted successfully.');
    }

    /**
     * Create a patient record from validated data.
     *
     * @param  array<string, mixed>  $validated
     */
    private function createPatient(array $validated): Patient
    {
        return Patient::create([
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            'full_name' => trim("{$validated['first_name']} {$validated['last_name']}"),
            'phone' => $validated['phone'] ?? null,
            'gender' => $validated['gender'] ?? null,
        ]);
    }

    /**
     * Create the initial visit for the patient.
     *
     * @param  array<string, mixed>  $validated
     */
    private function createVisit(array $validated, Patient $patient): Visit
    {
        $serviceType = VisitType::from($validated['service_type']);

        $status = match ($serviceType) {
            VisitType::Emergency => 'waiting',
            VisitType::DoctorVisit => 'waiting',
            VisitType::Laboratory => 'waiting',
        };

        return Visit::create([
            'patient_id' => $patient->id,
            'doctor_id' => $validated['doctor_id'] ?? null,
            'status' => $status,
            'service_type' => $serviceType->value,
            'complaint' => $validated['complaint'] ?? null,
            'checked_in_at' => now(),
        ]);
    }

    /**
     * Create an invoice for the visit and record payment when requested.
     *
     * @param  array<string, mixed>  $validated
     */
    private function createInvoice(array $validated, Patient $patient, Visit $visit): Invoice
    {
        $total = (float) $validated['fee'];
        $isPaid = (bool) ($validated['is_paid'] ?? false);
        $paidAmount = $isPaid ? (float) ($validated['paid_amount'] ?? $total) : 0.0;
        $status = $paidAmount >= $total ? 'paid' : ($paidAmount > 0 ? 'partial' : 'pending');

        $invoice = Invoice::create([
            'patient_id' => $patient->id,
            'visit_id' => $visit->id,
            'invoice_number' => 'INV-'.now()->format('YmdHis').'-'.rand(1000, 9999),
            'total_amount' => $total,
            'paid_amount' => $paidAmount,
            'status' => $status,
            'paid_at' => $status === 'paid' ? now() : null,
        ]);

        $itemType = match (VisitType::from($validated['service_type'])) {
            VisitType::Emergency => InvoiceItemType::Visit,
            VisitType::DoctorVisit => InvoiceItemType::Visit,
            VisitType::Laboratory => InvoiceItemType::Lab,
        };

        $description = match (VisitType::from($validated['service_type'])) {
            VisitType::Emergency => 'Emergency Service',
            VisitType::DoctorVisit => 'Doctor Visit',
            VisitType::Laboratory => 'Laboratory Service',
        };

        $invoice->items()->create([
            'description' => $description,
            'type' => $itemType->value,
            'quantity' => 1,
            'unit_price' => $total,
            'total_price' => $total,
        ]);

        return $invoice;
    }

    /**
     * Determine if the requested service is a laboratory order.
     *
     * @param  array<string, mixed>  $validated
     */
    private function isLaboratoryService(array $validated): bool
    {
        return VisitType::from($validated['service_type']) === VisitType::Laboratory;
    }

    /**
     * Create a laboratory order tied to the visit.
     *
     * @param  array<string, mixed>  $validated
     */
    private function createLabOrder(array $validated, Visit $visit): LabTest
    {
        return LabTest::create([
            'visit_id' => $visit->id,
            'doctor_id' => $validated['doctor_id'] ?? null,
            'name' => $validated['lab_test_name'] ?? 'Laboratory Request',
            'notes' => $validated['notes'] ?? null,
            'priority' => VisitType::from($validated['service_type']) === VisitType::Emergency ? 'urgent' : 'normal',
            'status' => 'pending',
        ]);
    }

    /**
     * Send notifications to the relevant department staff.
     *
     * @param  array<string, mixed>  $validated
     */
    private function sendNotifications(array $validated, Visit $visit, ?LabTest $labTest = null): void
    {
        $serviceType = VisitType::from($validated['service_type']);

        if ($serviceType === VisitType::DoctorVisit) {
            if (! empty($validated['doctor_id'])) {
                /** @var User|null $doctor */
                $doctor = User::find($validated['doctor_id']);

                if ($doctor !== null) {
                    $doctor->notify(new NewVisitNotification($visit));
                }

                User::where('role', UserRole::Admin)->get()->each(function (User $user) use ($visit): void {
                    $user->notify(new NewVisitNotification($visit));
                });
            } else {
                User::whereIn('role', [UserRole::Doctor, UserRole::Admin])->get()->each(function (User $user) use ($visit): void {
                    $user->notify(new NewVisitNotification($visit));
                });
            }
        }

        if ($serviceType === VisitType::Emergency) {
            User::whereIn('role', [UserRole::Doctor, UserRole::Admin])->get()->each(function (User $user) use ($visit): void {
                $user->notify(new NewVisitNotification($visit));
            });
        }

        if ($serviceType === VisitType::Laboratory && $labTest !== null) {
            User::whereIn('role', [UserRole::LabTechnician, UserRole::Admin])->get()->each(function (User $user) use ($labTest): void {
                $user->notify(new NewLabOrderNotification($labTest));
            });
        }
    }

    /**
     * Generate a small 3x4 inch payment receipt PDF.
     */
    private function generateReceipt(Invoice $invoice): string
    {
        $path = $this->receiptPath($invoice);
        $fullPath = Storage::disk('public')->path($path);

        $directory = dirname($fullPath);
        if (! is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        $invoice->loadMissing(['patient', 'visit.doctor', 'items']);

        Pdf::view('pdfs.receipt', ['invoice' => $invoice])
            ->paperSize(80, 200, 'mm')
            ->save($fullPath);

        return $path;
    }

    /**
     * Get the storage path for a receipt.
     */
    private function receiptPath(Invoice $invoice): string
    {
        return "receipts/{$invoice->id}.pdf";
    }
}
