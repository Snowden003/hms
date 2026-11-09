<?php

namespace App\Http\Controllers;

use App\Enums\InvoiceItemType;
use App\Enums\UserRole;
use App\Http\Requests\StorePrescriptionRequest;
use App\Models\Invoice;
use App\Models\Medicine;
use App\Models\Prescription;
use App\Models\User;
use App\Models\Visit;
use App\Notifications\NewPrescriptionNotification;
use App\Notifications\PrescriptionPaymentNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class PrescriptionController extends Controller
{
    /**
     * Display a listing of prescriptions.
     */
    public function index(Request $request): Response
    {
        return Inertia::render('prescriptions/index', [
            'prescriptions' => Prescription::with(['visit.patient', 'items.medicine'])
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
     * Show the form for creating a new prescription.
     */
    public function create(Request $request): Response
    {
        return Inertia::render('prescriptions/create', [
            'visits' => Visit::with('patient')
                ->whereIn('status', ['waiting', 'in-progress'])
                ->latest()
                ->get(),
            'medicines' => Medicine::where('stock_quantity', '>', 0)->orderBy('name')->get(),
            'preselectedVisitId' => $request->input('visit_id'),
        ]);
    }

    /**
     * Store a newly created prescription.
     */
    public function store(StorePrescriptionRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $sendToPharmacy = $request->boolean('send_to_pharmacy');
        $prescription = null;

        DB::transaction(function () use ($validated, $request, $sendToPharmacy, &$prescription) {
            $prescription = Prescription::create([
                'visit_id' => $validated['visit_id'],
                'doctor_id' => $request->user()->id,
                'patient_guidance' => $validated['patient_guidance'] ?? null,
                'status' => $sendToPharmacy ? 'sent' : 'pending',
                'sent_to_pharmacy_at' => $sendToPharmacy ? now() : null,
            ]);

            foreach ($validated['items'] as $item) {
                $prescription->items()->create($item);
            }
        });

        if ($sendToPharmacy && $prescription !== null) {
            $prescription->load(['visit.patient', 'items.medicine']);

            User::whereIn('role', [UserRole::Pharmacist, UserRole::Admin])->get()->each(function (User $user) use ($prescription): void {
                $user->notify(new NewPrescriptionNotification($prescription));
            });

            return redirect()->route('visits.show', $prescription->visit_id)
                ->with('status', 'Prescription created and sent to pharmacy.');
        }

        return redirect()->route('prescriptions.index')
            ->with('status', 'Prescription created successfully.');
    }

    /**
     * Display the specified prescription.
     */
    public function show(Prescription $prescription): Response
    {
        $prescription->load(['visit.patient', 'doctor', 'items.medicine']);

        $items = $prescription->items->map(function ($item) {
            $item->line_total = (float) $item->quantity * (float) $item->medicine->sale_price;

            return $item;
        });

        $total = $items->sum('line_total');

        $paidInvoice = $prescription->invoice?->status === 'paid'
            ? $prescription->invoice
            : null;

        return Inertia::render('prescriptions/show', [
            'prescription' => $prescription,
            'items' => $items,
            'total' => $total,
            'isPaid' => $paidInvoice !== null,
            'paidInvoiceId' => $paidInvoice?->id,
        ]);
    }

    /**
     * Send the prescription to the pharmacy.
     */
    public function sendToPharmacy(Prescription $prescription): RedirectResponse
    {
        $prescription->update([
            'status' => 'sent',
            'sent_to_pharmacy_at' => now(),
        ]);

        $prescription->load(['visit.patient', 'items.medicine']);

        User::whereIn('role', [UserRole::Pharmacist, UserRole::Admin])->get()->each(function (User $user) use ($prescription): void {
            $user->notify(new NewPrescriptionNotification($prescription));
        });

        return redirect()->route('prescriptions.index')
            ->with('status', 'Prescription sent to pharmacy.');
    }

    /**
     * Send the prescription to reception for payment.
     */
    public function sendToReception(Prescription $prescription): RedirectResponse
    {
        if ($prescription->invoice_id !== null) {
            return redirect()->route('prescriptions.show', $prescription)
                ->with('toast', [
                    'type' => 'warning',
                    'message' => 'This prescription has already been sent to reception for payment.',
                ]);
        }

        $prescription->load(['visit.patient', 'items.medicine']);

        try {
            DB::transaction(function () use ($prescription): void {
                $total = $prescription->items->sum(
                    fn ($item) => (float) $item->quantity * (float) $item->medicine->sale_price
                );

                $invoice = Invoice::create([
                    'patient_id' => $prescription->visit->patient_id,
                    'visit_id' => $prescription->visit_id,
                    'invoice_number' => 'PRX-'.now()->format('YmdHis').'-'.rand(1000, 9999),
                    'total_amount' => $total,
                    'paid_amount' => 0,
                    'status' => 'pending',
                ]);

                foreach ($prescription->items as $item) {
                    $invoice->items()->create([
                        'description' => $item->medicine->name,
                        'type' => InvoiceItemType::Pharmacy,
                        'quantity' => (int) $item->quantity,
                        'unit_price' => $item->medicine->sale_price,
                        'total_price' => (float) $item->quantity * (float) $item->medicine->sale_price,
                        'billable_id' => $item->id,
                        'billable_type' => $item->getMorphClass(),
                    ]);
                }

                $prescription->update(['invoice_id' => $invoice->id]);
            });
        } catch (Throwable $e) {
            report($e);

            return redirect()->route('prescriptions.show', $prescription)
                ->with('toast', [
                    'type' => 'error',
                    'message' => 'Failed to send prescription to reception.',
                ]);
        }

        $prescription->load('invoice');

        User::whereIn('role', [UserRole::Receptionist, UserRole::Admin])->get()->each(function (User $user) use ($prescription): void {
            $user->notify(new PrescriptionPaymentNotification($prescription));
        });

        return redirect()->route('prescriptions.show', $prescription)
            ->with('toast', [
                'type' => 'success',
                'message' => 'Prescription sent to reception for payment.',
            ]);
    }

    /**
     * Mark the prescription as dispensed.
     */
    public function dispense(Request $request, Prescription $prescription): RedirectResponse
    {
        if ($prescription->status === 'dispensed') {
            return redirect()->route('prescriptions.index')
                ->with('toast', [
                    'type' => 'warning',
                    'message' => 'This prescription has already been dispensed.',
                ]);
        }

        DB::transaction(function () use ($prescription, $request) {
            foreach ($prescription->items as $item) {
                $medicine = $item->medicine;
                $medicine->decrement('stock_quantity', (float) $item->quantity);
            }

            $prescription->update([
                'status' => 'dispensed',
                'dispensed_at' => now(),
                'dispensed_by' => $request->user()->id,
            ]);
        });

        return redirect()->route('prescriptions.index')
            ->with('status', 'Prescription dispensed successfully.');
    }
}
