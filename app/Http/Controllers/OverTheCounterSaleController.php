<?php

namespace App\Http\Controllers;

use App\Models\Medicine;
use App\Models\OverTheCounterSale;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\LaravelPdf\Facades\Pdf;

class OverTheCounterSaleController extends Controller
{
    /**
     * Display a listing of over-the-counter sales.
     */
    public function index(Request $request): Response
    {
        return Inertia::render('sales/index', [
            'sales' => OverTheCounterSale::query()
                ->with('items.medicine')
                ->when($request->input('search'), function ($query, $search) {
                    $query->where('sale_number', 'like', "%{$search}%")
                        ->orWhere('customer_name', 'like', "%{$search}%");
                })
                ->latest()
                ->paginate(15)
                ->withQueryString(),
            'filters' => $request->only(['search']),
        ]);
    }

    /**
     * Show the form for creating a new over-the-counter sale.
     */
    public function create(): Response
    {
        return Inertia::render('sales/create', [
            'medicines' => Medicine::query()
                ->where('stock_quantity', '>', 0)
                ->orderBy('name')
                ->get(['id', 'name', 'code', 'unit', 'stock_quantity', 'unit_price']),
        ]);
    }

    /**
     * Store a newly created over-the-counter sale.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'customer_name' => ['required', 'string', 'max:255'],
            'customer_phone' => ['nullable', 'string', 'max:30'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.medicine_id' => ['required', 'integer', 'exists:medicines,id'],
            'items.*.quantity' => ['required', 'numeric', 'min:0.01'],
        ]);

        DB::transaction(function () use ($validated, $request) {
            $sale = OverTheCounterSale::create([
                'sale_number' => 'OTC-'.now()->format('YmdHis').'-'.rand(1000, 9999),
                'customer_name' => $validated['customer_name'],
                'customer_phone' => $validated['customer_phone'] ?? null,
                'status' => 'paid',
                'paid_at' => now(),
                'total_amount' => 0,
            ]);

            $total = 0;

            foreach ($validated['items'] as $index => $item) {
                /** @var Medicine $medicine */
                $medicine = Medicine::query()->lockForUpdate()->findOrFail($item['medicine_id']);
                $unitPrice = (float) $medicine->unit_price;
                $quantity = (float) $item['quantity'];

                if ($medicine->stock_quantity < $quantity) {
                    throw ValidationException::withMessages([
                        "items.{$index}.quantity" => "Only {$medicine->stock_quantity} {$medicine->unit} of {$medicine->name} available in stock.",
                    ]);
                }

                $itemTotal = $unitPrice * $quantity;
                $total += $itemTotal;

                $sale->items()->create([
                    'medicine_id' => $medicine->id,
                    'quantity' => $quantity,
                    'unit_price' => $unitPrice,
                    'total_price' => $itemTotal,
                ]);

                $medicine->decrement('stock_quantity', $quantity);
            }

            $sale->update([
                'total_amount' => $total,
                'dispensed_at' => now(),
                'dispensed_by' => $request->user()->id,
            ]);
        });

        return redirect()->route('over-the-counter-sales.index')
            ->with('status', 'Sale recorded and medicine stock updated.');
    }

    /**
     * Remove the specified over-the-counter sale.
     */
    public function destroy(OverTheCounterSale $sale): RedirectResponse
    {
        DB::transaction(function () use ($sale) {
            if ($sale->dispensed_at !== null) {
                $sale->load('items.medicine');

                foreach ($sale->items as $item) {
                    $item->medicine->increment('stock_quantity', (float) $item->quantity);
                }
            }

            $sale->delete();
        });

        Storage::disk('public')->delete("receipts/otc-{$sale->id}.pdf");

        return redirect()->route('over-the-counter-sales.index')
            ->with('status', 'Sale deleted and stock restored.');
    }

    /**
     * Mark the sale as paid and generate a receipt.
     */
    public function pay(Request $request, OverTheCounterSale $sale): RedirectResponse
    {
        if ($sale->status !== 'pending_payment') {
            return redirect()->route('dashboards.reception')
                ->with('error', 'This sale has already been completed.');
        }

        $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01', "max:{$sale->total_amount}"],
        ]);

        $sale->update([
            'status' => 'paid',
            'paid_at' => now(),
        ]);

        $this->generateReceipt($sale);

        return redirect()->route('dashboards.reception')
            ->with('status', 'Payment recorded. Receipt ready for printing.');
    }

    /**
     * Dispense the paid sale from the pharmacy.
     */
    public function dispense(Request $request, OverTheCounterSale $sale): RedirectResponse
    {
        if ($sale->dispensed_at !== null) {
            return redirect()->route('prescriptions.index')
                ->with('error', 'This sale has already been completed.');
        }

        if ($sale->status !== 'paid') {
            return redirect()->route('prescriptions.index')
                ->with('error', 'Sale must be paid before dispensing.');
        }

        DB::transaction(function () use ($sale, $request) {
            foreach ($sale->items as $item) {
                $item->medicine->decrement('stock_quantity', (float) $item->quantity);
            }

            $sale->update([
                'status' => 'dispensed',
                'dispensed_at' => now(),
                'dispensed_by' => $request->user()->id,
            ]);
        });

        return redirect()->route('prescriptions.index')
            ->with('status', 'Medicine dispensed successfully.');
    }

    /**
     * Download the payment receipt PDF for the sale.
     */
    public function receipt(OverTheCounterSale $sale): mixed
    {
        $path = "receipts/otc-{$sale->id}.pdf";

        if (! Storage::disk('public')->exists($path)) {
            $this->generateReceipt($sale);
        }

        return Storage::disk('public')->download($path, "receipt-{$sale->sale_number}.pdf");
    }

    /**
     * Generate the 3x4 receipt PDF for the sale.
     */
    private function generateReceipt(OverTheCounterSale $sale): void
    {
        $sale->load(['items.medicine']);

        $path = "receipts/otc-{$sale->id}.pdf";
        $fullPath = Storage::disk('public')->path($path);
        $directory = dirname($fullPath);

        if (! is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        Pdf::view('pdfs.otc-receipt', ['sale' => $sale])
            ->paperSize(3, 4, 'in')
            ->save($fullPath);
    }
}
