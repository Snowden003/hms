<?php

namespace App\Http\Controllers;

use App\Enums\InvoiceItemType;
use App\Http\Requests\StoreInvoiceRequest;
use App\Models\Invoice;
use App\Models\Patient;
use App\Models\Prescription;
use App\Models\Visit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\LaravelPdf\Facades\Pdf;

class InvoiceController extends Controller
{
    /**
     * Display a listing of invoices.
     */
    public function index(Request $request): Response
    {
        return Inertia::render('invoices/index', [
            'invoices' => Invoice::with(['patient', 'visit'])
                ->when($request->input('search'), function ($query, $search) {
                    $query->where('invoice_number', 'like', "%{$search}%")
                        ->orWhereHas('patient', function ($q) use ($search) {
                            $q->where('full_name', 'like', "%{$search}%");
                        });
                })
                ->when($request->input('status') && $request->input('status') !== 'all', function ($query, $status) {
                    $query->where('status', $status);
                })
                ->latest()
                ->paginate(15)
                ->withQueryString(),
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    /**
     * Show the form for creating a new invoice.
     */
    public function create(Request $request): Response
    {
        return Inertia::render('invoices/create', [
            'patients' => Patient::orderBy('full_name')->get(['id', 'full_name']),
            'visits' => Visit::with('patient')
                ->whereIn('status', ['in-progress', 'completed'])
                ->latest()
                ->get(),
            'preselectedVisitId' => $request->input('visit_id'),
        ]);
    }

    /**
     * Store a newly created invoice.
     */
    public function store(StoreInvoiceRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated) {
            $total = array_sum(
                array_map(
                    fn (array $item): float => $item['quantity'] * $item['unit_price'],
                    $validated['items'],
                ),
            );

            $invoice = Invoice::create([
                'patient_id' => $validated['patient_id'],
                'visit_id' => $validated['visit_id'],
                'invoice_number' => 'INV-'.now()->format('YmdHis').'-'.rand(1000, 9999),
                'total_amount' => $total,
                'paid_amount' => 0,
                'status' => 'pending',
            ]);

            foreach ($validated['items'] as $item) {
                $type = $item['type'] ?? InvoiceItemType::Visit->value;

                $invoice->items()->create([
                    'description' => $item['description'],
                    'type' => $type,
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'total_price' => $item['quantity'] * $item['unit_price'],
                ]);
            }
        });

        return redirect()->route('invoices.index')
            ->with('status', 'Invoice created successfully.');
    }

    /**
     * Display the specified invoice.
     */
    public function show(Invoice $invoice): Response
    {
        $invoice->load(['patient', 'visit', 'items']);

        $prescription = null;

        if ($invoice->status === 'paid') {
            $prescription = Prescription::with(['visit.patient', 'doctor', 'items.medicine'])
                ->where('invoice_id', $invoice->id)
                ->first();
        }

        return Inertia::render('invoices/show', [
            'invoice' => $invoice,
            'prescription' => $prescription?->loadMissing(['visit.patient', 'doctor', 'items.medicine']),
        ]);
    }

    /**
     * Record a payment for the invoice.
     */
    public function pay(Request $request, Invoice $invoice): RedirectResponse
    {
        $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01', "max:{$invoice->total_amount}"],
        ]);

        $paidAmount = $invoice->paid_amount + $request->input('amount');

        $invoice->update([
            'paid_amount' => $paidAmount,
            'status' => $paidAmount >= $invoice->total_amount ? 'paid' : 'partial',
            'paid_at' => $paidAmount >= $invoice->total_amount ? now() : $invoice->paid_at,
        ]);

        if ($invoice->status === 'paid' && Prescription::where('invoice_id', $invoice->id)->exists()) {
            $prescription = Prescription::with('items.medicine')
                ->where('invoice_id', $invoice->id)
                ->first();

            if ($prescription !== null && $prescription->status !== 'dispensed') {
                DB::transaction(function () use ($prescription, $request): void {
                    foreach ($prescription->items as $item) {
                        $item->medicine->decrement('stock_quantity', (float) $item->quantity);
                    }

                    $prescription->update([
                        'status' => 'dispensed',
                        'dispensed_at' => now(),
                        'dispensed_by' => $request->user()->id,
                    ]);
                });
            }

            $this->ensureReceipt($invoice);
        }

        return redirect()->route('invoices.show', $invoice)
            ->with('status', 'Payment recorded successfully.');
    }

    /**
     * Display all invoices for payment checking and verification.
     */
    public function paymentChecks(Request $request): Response
    {
        return Inertia::render('invoices/payment-checks', [
            'invoices' => Invoice::with(['patient', 'visit', 'checkedBy'])
                ->when($request->input('search'), function ($query, $search) {
                    $query->where('invoice_number', 'like', "%{$search}%")
                        ->orWhereHas('patient', function ($q) use ($search) {
                            $q->where('full_name', 'like', "%{$search}%");
                        });
                })
                ->when($request->input('status') && $request->input('status') !== 'all', function ($query, $status) {
                    if ($status === 'unchecked') {
                        $query->whereNull('checked_at');
                    } elseif ($status === 'checked') {
                        $query->whereNotNull('checked_at');
                    } else {
                        $query->where('status', $status);
                    }
                })
                ->latest()
                ->paginate(15)
                ->withQueryString(),
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    /**
     * Mark a payment as checked/verified.
     */
    public function markAsChecked(Invoice $invoice): RedirectResponse
    {
        $invoice->update([
            'checked_at' => now(),
            'checked_by' => auth()->id(),
        ]);

        return redirect()->back()
            ->with('toast', [
                'type' => 'success',
                'message' => 'Payment marked as checked.',
            ]);
    }

    /**
     * Download the payment receipt PDF for the invoice.
     */
    public function receipt(Invoice $invoice): mixed
    {
        $path = $this->ensureReceipt($invoice);

        return response()->download(
            Storage::disk('public')->path($path),
            "receipt-{$invoice->invoice_number}.pdf",
        );
    }

    /**
     * Ensure the receipt PDF exists and return its storage path.
     */
    private function ensureReceipt(Invoice $invoice): string
    {
        $path = "receipts/{$invoice->id}.pdf";

        if (Storage::disk('public')->exists($path)) {
            return $path;
        }

        $fullPath = Storage::disk('public')->path($path);
        $directory = dirname($fullPath);

        if (! is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        $invoice->loadMissing(['patient', 'visit.doctor', 'items']);

        Pdf::view('pdfs.receipt', ['invoice' => $invoice])
            ->paperSize(80, 200, 'mm')
            ->withBrowsershot(fn ($b) => $b->windowSize(302, 756))
            ->save($fullPath);

        return $path;
    }

    /**
     * Download the prescription PDF associated with the invoice.
     */
    public function prescriptionPdf(Invoice $invoice): mixed
    {
        $prescription = Prescription::with(['visit.patient', 'doctor', 'items.medicine'])
            ->where('invoice_id', $invoice->id)
            ->firstOrFail();

        $path = $this->ensurePrescriptionPdf($invoice, $prescription);

        return response()->download(
            Storage::disk('public')->path($path),
            "prescription-{$prescription->id}-{$invoice->invoice_number}.pdf",
        );
    }

    /**
     * Ensure the prescription PDF exists and return its storage path.
     */
    private function ensurePrescriptionPdf(Invoice $invoice, Prescription $prescription): string
    {
        $path = "prescriptions/{$invoice->id}.pdf";

        if (Storage::disk('public')->exists($path)) {
            return $path;
        }

        $fullPath = Storage::disk('public')->path($path);
        $directory = dirname($fullPath);

        if (! is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        $items = $prescription->items->map(function ($item) {
            $item->line_total = (float) $item->quantity * (float) $item->medicine->sale_price;

            return $item;
        });

        Pdf::view('pdfs.prescription', [
            'invoice' => $invoice,
            'prescription' => $prescription,
            'items' => $items,
            'total' => $items->sum('line_total'),
        ])
            ->save($fullPath);

        return $path;
    }
}
