<?php

namespace App\Http\Controllers;

use App\Enums\InvoiceItemType;
use App\Enums\UserRole;
use App\Http\Requests\StoreLabTestRequest;
use App\Models\Invoice;
use App\Models\LabResult;
use App\Models\LabTest;
use App\Models\Patient;
use App\Models\User;
use App\Models\Visit;
use App\Notifications\LabBillNotification;
use App\Notifications\NewLabOrderNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class LabTestController extends Controller
{
    /**
     * Display a listing of lab tests.
     */
    public function index(Request $request): Response
    {
        return Inertia::render('lab-tests/index', [
            'labTests' => LabTest::with(['visit.patient', 'doctor', 'result.technician'])
                ->when($request->input('search'), function ($query, $search) {
                    $query->whereHas('visit.patient', function ($q) use ($search) {
                        $q->where('full_name', 'like', "%{$search}%");
                    });
                })
                ->when($request->input('status'), function ($query, $status) {
                    $query->where('status', $status);
                })
                ->latest()
                ->paginate(15)
                ->withQueryString(),
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    /**
     * Show the form for creating a new lab test.
     */
    public function create(Request $request): Response
    {
        $visits = Visit::with('patient')->latest()->get();

        return Inertia::render('lab-tests/create', [
            'patients' => Patient::orderBy('full_name')->get(),
            'visits' => $visits,
            'preselectedVisitId' => $request->input('visit_id'),
        ]);
    }

    /**
     * Store a newly created lab test.
     */
    public function store(StoreLabTestRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $labTest = LabTest::create([
            'visit_id' => $validated['visit_id'],
            'doctor_id' => $request->user()->id,
            'name' => $validated['name'],
            'notes' => $validated['notes'],
            'priority' => $validated['priority'] ?? 'normal',
            'status' => 'pending',
        ]);

        $labTest->load('visit.patient');

        User::whereIn('role', [UserRole::LabTechnician, UserRole::Admin])->get()->each(function (User $user) use ($labTest): void {
            $user->notify(new NewLabOrderNotification($labTest));
        });

        return redirect()->route('lab-tests.index')
            ->with('status', 'Lab test requested successfully.');
    }

    /**
     * Display the specified lab test.
     */
    public function show(LabTest $labTest): Response
    {
        return Inertia::render('lab-tests/show', [
            'labTest' => $labTest->load(['visit.patient', 'doctor', 'result.technician', 'invoice']),
        ]);
    }

    /**
     * Update the status of the lab test.
     */
    public function updateStatus(Request $request, LabTest $labTest): RedirectResponse
    {
        $request->validate([
            'status' => ['required', 'string', 'in:pending,in-progress,completed'],
        ]);

        $updates = ['status' => $request->input('status')];

        if ($request->input('status') === 'in-progress') {
            $updates['sample_collected_at'] = now();
        }

        if ($request->input('status') === 'completed') {
            $updates['completed_at'] = now();
        }

        $labTest->update($updates);

        return redirect()->route('lab-tests.show', $labTest)
            ->with('status', 'Lab test status updated.');
    }

    /**
     * Store the result for a lab test.
     */
    public function storeResult(Request $request, LabTest $labTest): RedirectResponse
    {
        $request->validate([
            'result' => ['required', 'string'],
            'remarks' => ['nullable', 'string'],
        ]);

        DB::transaction(function () use ($request, $labTest) {
            LabResult::updateOrCreate(
                ['lab_test_id' => $labTest->id],
                [
                    'technician_id' => $request->user()->id,
                    'result' => $request->input('result'),
                    'remarks' => $request->input('remarks'),
                    'reported_at' => now(),
                ],
            );

            $labTest->update([
                'status' => 'completed',
                'completed_at' => now(),
            ]);
        });

        return redirect()->route('lab-tests.show', $labTest)
            ->with('status', 'Lab result recorded successfully.');
    }

    /**
     * Send the completed lab test to reception for settlement.
     */
    public function sendToReception(Request $request, LabTest $labTest): RedirectResponse
    {
        if ($labTest->status !== 'completed') {
            return redirect()->route('lab-tests.show', $labTest)
                ->with('toast', [
                    'type' => 'warning',
                    'message' => 'Only completed lab tests can be sent to reception.',
                ]);
        }

        if ($labTest->invoice_id !== null) {
            return redirect()->route('lab-tests.show', $labTest)
                ->with('toast', [
                    'type' => 'warning',
                    'message' => 'This lab test has already been sent to reception.',
                ]);
        }

        $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
        ]);

        $amount = (float) $request->input('amount');

        DB::transaction(function () use ($labTest, $amount): void {
            $invoice = Invoice::create([
                'patient_id' => $labTest->visit->patient_id,
                'visit_id' => $labTest->visit_id,
                'invoice_number' => 'LAB-'.now()->format('YmdHis').'-'.rand(1000, 9999),
                'total_amount' => $amount,
                'paid_amount' => 0,
                'status' => 'pending',
            ]);

            $invoice->items()->create([
                'description' => $labTest->name,
                'type' => InvoiceItemType::Lab,
                'quantity' => 1,
                'unit_price' => $amount,
                'total_price' => $amount,
                'billable_id' => $labTest->id,
                'billable_type' => $labTest->getMorphClass(),
            ]);

            $labTest->update(['invoice_id' => $invoice->id]);
        });

        $labTest->load('invoice');

        User::whereIn('role', [UserRole::Receptionist, UserRole::Admin])->get()->each(function (User $user) use ($labTest, $amount): void {
            $user->notify(new LabBillNotification($labTest, $amount));
        });

        return redirect()->route('lab-tests.show', $labTest)
            ->with('toast', [
                'type' => 'success',
                'message' => 'Lab test sent to reception for settlement.',
            ]);
    }
}
