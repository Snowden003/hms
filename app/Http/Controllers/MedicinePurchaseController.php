<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMedicinePurchaseRequest;
use App\Models\Medicine;
use App\Models\MedicinePurchase;
use App\Models\Supplier;
use App\Models\SupplierPayment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class MedicinePurchaseController extends Controller
{
    /**
     * Display a listing of medicine purchases.
     */
    public function index(Request $request): Response
    {
        return Inertia::render('purchases/index', [
            'purchases' => MedicinePurchase::query()
                ->with(['medicine', 'supplierRelation'])
                ->when($request->input('search'), function ($query, $search) {
                    $query->where(function ($q) use ($search) {
                        $q->whereHas('medicine', function ($sub) use ($search) {
                            $sub->where('name', 'like', "%{$search}%")
                                ->orWhere('code', 'like', "%{$search}%");
                        })
                            ->orWhere('supplier', 'like', "%{$search}%")
                            ->orWhere('invoice_reference', 'like', "%{$search}%")
                            ->orWhereHas('supplierRelation', function ($sub) use ($search) {
                                $sub->where('name', 'like', "%{$search}%")
                                    ->orWhere('company_name', 'like', "%{$search}%");
                            });
                    });
                })
                ->latest('purchased_at')
                ->paginate(15)
                ->withQueryString(),
            'filters' => $request->only(['search']),
        ]);
    }

    /**
     * Show the form for creating a new medicine purchase.
     */
    public function create(): Response
    {
        return Inertia::render('purchases/create', [
            'medicines' => Medicine::query()
                ->orderBy('name')
                ->get(['id', 'name', 'unit', 'stock_quantity', 'purchase_price']),
            'suppliers' => Supplier::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'company_name', 'payment_terms']),
        ]);
    }

    /**
     * Store a newly created medicine purchase and update stock.
     */
    public function store(StoreMedicinePurchaseRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated, $request) {
            /** @var Medicine $medicine */
            $medicine = Medicine::query()->findOrFail($validated['medicine_id']);

            $quantity = (float) $validated['quantity'];
            $unitPrice = (float) $validated['unit_price'];
            $totalPrice = round($quantity * $unitPrice, 2);

            $supplierId = ! empty($validated['supplier_id']) ? (int) $validated['supplier_id'] : null;
            $supplierName = $validated['supplier'] ?? null;

            if ($supplierId && ! $supplierName) {
                $supplier = Supplier::query()->find($supplierId);
                $supplierName = $supplier?->name;
            }

            $paymentStatus = $validated['payment_status'] ?? 'paid';
            $paidAmount = match ($paymentStatus) {
                'unpaid' => 0.0,
                'partial' => min($totalPrice, (float) ($validated['paid_amount'] ?? 0)),
                default => $totalPrice,
            };

            /** @var MedicinePurchase $purchase */
            $purchase = MedicinePurchase::create([
                'medicine_id' => $medicine->id,
                'supplier_id' => $supplierId,
                'quantity' => $quantity,
                'unit_price' => $unitPrice,
                'total_price' => $totalPrice,
                'supplier' => $supplierName,
                'payment_status' => $paymentStatus,
                'paid_amount' => $paidAmount,
                'due_date' => $validated['due_date'] ?? null,
                'invoice_reference' => $validated['invoice_reference'] ?? null,
                'purchased_at' => $validated['purchased_at'] ?? now(),
            ]);

            // If a supplier is selected and an initial payment was made, record the payment
            if ($supplierId && $paidAmount > 0) {
                SupplierPayment::create([
                    'supplier_id' => $supplierId,
                    'medicine_purchase_id' => $purchase->id,
                    'amount' => $paidAmount,
                    'payment_method' => 'cash',
                    'reference_number' => $validated['invoice_reference'] ?? null,
                    'paid_at' => $validated['purchased_at'] ?? now(),
                    'notes' => 'Initial payment upon purchase recording',
                    'recorded_by' => $request->user()?->id,
                ]);
            }

            $medicine->increment('stock_quantity', $quantity);
        });

        return redirect()->route('purchases.index')
            ->with('status', 'Purchase recorded and stock updated.');
    }
}
