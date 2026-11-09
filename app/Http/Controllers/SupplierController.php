<?php

namespace App\Http\Controllers;

use App\Http\Requests\RecordSupplierPaymentRequest;
use App\Http\Requests\StoreSupplierRequest;
use App\Http\Requests\UpdateSupplierRequest;
use App\Models\MedicinePurchase;
use App\Models\Supplier;
use App\Models\SupplierPayment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class SupplierController extends Controller
{
    /**
     * Display a listing of suppliers with payables and balance totals.
     */
    public function index(Request $request): Response
    {
        $status = $request->query('status', 'active');
        $search = $request->query('search');

        $query = Supplier::query()
            ->withCount('purchases')
            ->withSum('purchases as total_purchased', 'total_price')
            ->withSum('payments as total_paid', 'amount')
            ->when($status === 'active', fn ($q) => $q->where('is_active', true))
            ->when($status === 'inactive', fn ($q) => $q->where('is_active', false))
            ->when($search, function ($q, $search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('name', 'like', "%{$search}%")
                        ->orWhere('company_name', 'like', "%{$search}%")
                        ->orWhere('contact_person', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            });

        // System-wide supplier payables overview
        $totalPurchasedAll = (float) MedicinePurchase::whereNotNull('supplier_id')->sum('total_price');
        $totalPaidAll = (float) SupplierPayment::sum('amount');
        $totalOutstandingAll = max(0, $totalPurchasedAll - $totalPaidAll);

        return Inertia::render('suppliers/index', [
            'suppliers' => $query->latest()->paginate(15)->withQueryString(),
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
            'metrics' => [
                'total_suppliers' => Supplier::count(),
                'active_suppliers' => Supplier::where('is_active', true)->count(),
                'total_purchased' => $totalPurchasedAll,
                'total_paid' => $totalPaidAll,
                'total_outstanding' => $totalOutstandingAll,
            ],
        ]);
    }

    /**
     * Show the form for creating a new supplier.
     */
    public function create(): Response
    {
        return Inertia::render('suppliers/create');
    }

    /**
     * Store a newly created supplier in storage.
     */
    public function store(StoreSupplierRequest $request): RedirectResponse
    {
        $supplier = Supplier::create($request->validated());

        return redirect()->route('suppliers.show', $supplier)
            ->with('status', 'Supplier registered successfully.');
    }

    /**
     * Display the specified supplier with purchase ledger, payments, and balance.
     */
    public function show(Supplier $supplier): Response
    {
        $supplier->loadCount('purchases');

        $purchases = $supplier->purchases()
            ->with('medicine')
            ->latest('purchased_at')
            ->paginate(10, ['*'], 'purchases_page')
            ->withQueryString();

        $payments = $supplier->payments()
            ->with(['recorder', 'medicinePurchase.medicine'])
            ->latest('paid_at')
            ->paginate(10, ['*'], 'payments_page')
            ->withQueryString();

        $totalPurchased = (float) $supplier->purchases()->sum('total_price');
        $totalPaid = (float) $supplier->payments()->sum('amount');
        $outstanding = max(0, $totalPurchased - $totalPaid);

        $unpaidPurchases = $supplier->purchases()
            ->whereIn('payment_status', ['unpaid', 'partial'])
            ->with('medicine')
            ->latest('purchased_at')
            ->get();

        return Inertia::render('suppliers/show', [
            'supplier' => $supplier,
            'purchases' => $purchases,
            'payments' => $payments,
            'unpaidPurchases' => $unpaidPurchases,
            'balance' => [
                'total_purchased' => $totalPurchased,
                'total_paid' => $totalPaid,
                'outstanding' => $outstanding,
            ],
        ]);
    }

    /**
     * Show the form for editing the specified supplier.
     */
    public function edit(Supplier $supplier): Response
    {
        return Inertia::render('suppliers/edit', [
            'supplier' => $supplier,
        ]);
    }

    /**
     * Update the specified supplier in storage.
     */
    public function update(UpdateSupplierRequest $request, Supplier $supplier): RedirectResponse
    {
        $supplier->update($request->validated());

        return redirect()->route('suppliers.show', $supplier)
            ->with('status', 'Supplier profile updated.');
    }

    /**
     * Toggle active state or delete supplier.
     */
    public function destroy(Supplier $supplier): RedirectResponse
    {
        if ($supplier->purchases()->exists()) {
            $supplier->update(['is_active' => false]);

            return redirect()->route('suppliers.index')
                ->with('status', 'Supplier deactivated because purchase records exist.');
        }

        $supplier->delete();

        return redirect()->route('suppliers.index')
            ->with('status', 'Supplier deleted.');
    }

    /**
     * Record a payment made to the supplier towards outstanding payables.
     */
    public function recordPayment(RecordSupplierPaymentRequest $request, Supplier $supplier): RedirectResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated, $supplier, $request) {
            $amount = (float) $validated['amount'];
            $specificPurchaseId = ! empty($validated['medicine_purchase_id']) ? (int) $validated['medicine_purchase_id'] : null;

            // Create payment record
            SupplierPayment::create([
                'supplier_id' => $supplier->id,
                'medicine_purchase_id' => $specificPurchaseId,
                'amount' => $amount,
                'payment_method' => $validated['payment_method'],
                'reference_number' => $validated['reference_number'] ?? null,
                'paid_at' => $validated['paid_at'] ?? now(),
                'notes' => $validated['notes'] ?? null,
                'recorded_by' => $request->user()?->id,
            ]);

            // Allocate to specific purchase or cascade across oldest unpaid purchases
            if ($specificPurchaseId) {
                /** @var MedicinePurchase|null $purchase */
                $purchase = MedicinePurchase::find($specificPurchaseId);
                if ($purchase) {
                    $newPaid = (float) $purchase->paid_amount + $amount;
                    $status = $newPaid >= (float) $purchase->total_price ? 'paid' : 'partial';
                    $purchase->update([
                        'paid_amount' => $newPaid,
                        'payment_status' => $status,
                    ]);
                }
            } else {
                // Cascade remaining payment towards oldest unpaid/partial purchases
                $remainingToApply = $amount;
                $unpaidPurchases = $supplier->purchases()
                    ->whereIn('payment_status', ['unpaid', 'partial'])
                    ->oldest('purchased_at')
                    ->get();

                foreach ($unpaidPurchases as $p) {
                    if ($remainingToApply <= 0) {
                        break;
                    }

                    $due = max(0, (float) $p->total_price - (float) $p->paid_amount);
                    $allocated = min($due, $remainingToApply);

                    $newPaid = (float) $p->paid_amount + $allocated;
                    $status = $newPaid >= (float) $p->total_price ? 'paid' : 'partial';

                    $p->update([
                        'paid_amount' => $newPaid,
                        'payment_status' => $status,
                    ]);

                    $remainingToApply -= $allocated;
                }
            }
        });

        return redirect()->route('suppliers.show', $supplier)
            ->with('status', 'Payment of '.number_format($validated['amount'], 2).' recorded successfully.');
    }
}
