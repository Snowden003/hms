<?php

namespace App\Http\Controllers;

use App\Enums\MedicineType;
use App\Http\Requests\StoreMedicineRequest;
use App\Models\Medicine;
use App\Models\MedicineFamily;
use App\Models\MedicinePurchase;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class InventoryController extends Controller
{
    /**
     * Display a listing of medicines in the inventory.
     */
    public function index(Request $request): Response
    {
        $medicinesQuery = Medicine::query()
            ->with('family')
            ->when($request->input('search'), function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('code', 'like', "%{$search}%")
                        ->orWhereHas('family', function ($familyQuery) use ($search) {
                            $familyQuery->where('name', 'like', "%{$search}%");
                        });
                });
            })
            ->when($request->input('type'), function ($query, $type) {
                $query->where('type', $type);
            });

        $medicines = $medicinesQuery->clone()
            ->orderBy('name')
            ->paginate(100)
            ->withQueryString();

        $stats = [
            'total_items' => Medicine::count(),
            'low_stock_count' => Medicine::whereColumn('stock_quantity', '<=', 'reorder_level')->count(),
            'expiring_soon' => Medicine::whereNotNull('expiration_date')
                ->where('expiration_date', '<=', now()->addDays(30))
                ->where('expiration_date', '>=', now())
                ->count(),
            'total_value' => (float) Medicine::selectRaw('SUM(stock_quantity * purchase_price) as total_value')->value('total_value'),
        ];

        $stockByFamily = MedicineFamily::withSum('medicines', 'stock_quantity')
            ->orderByDesc('medicines_sum_stock_quantity')
            ->take(5)
            ->get()
            ->map(fn ($family) => [
                'name' => $family->name,
                'stock' => (int) $family->medicines_sum_stock_quantity,
            ]);

        $recentAdditions = Medicine::where('created_at', '>=', now()->subDays(7))
            ->selectRaw('DATE(created_at) as date, COUNT(*) as count')
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn ($item) => [
                'date' => date('M d', strtotime($item->date)),
                'count' => $item->count,
            ]);

        return Inertia::render('inventory/index', [
            'medicines' => $medicines,
            'stats' => $stats,
            'chartData' => [
                'stockByFamily' => $stockByFamily,
                'recentAdditions' => $recentAdditions,
            ],
            'filters' => $request->only(['search', 'type']),
            'types' => array_map(fn (MedicineType $type) => [
                'value' => $type->value,
                'label' => $type->label(),
            ], MedicineType::cases()),
        ]);
    }

    /**
     * Show the form for creating a new medicine.
     */
    public function create(): Response
    {
        $expiringSoonThreshold = now()->addDays(30)->endOfDay();
        $expiringMedicines = Medicine::query()
            ->with('family')
            ->whereNotNull('expiration_date')
            ->where('expiration_date', '<=', $expiringSoonThreshold)
            ->orderBy('expiration_date')
            ->get();

        return Inertia::render('inventory/create', [
            'families' => MedicineFamily::orderBy('name')->get(['id', 'name']),
            'types' => array_map(fn (MedicineType $type) => [
                'value' => $type->value,
                'label' => $type->label(),
            ], MedicineType::cases()),
            'expiringMedicines' => $expiringMedicines,
        ]);
    }

    /**
     * Store a newly created medicine.
     */
    public function store(StoreMedicineRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $validated['unit_price'] = $validated['sale_price'];
        $purchaseQuantity = isset($validated['purchase_quantity']) ? (float) $validated['purchase_quantity'] : 0;

        DB::transaction(function () use ($validated, $purchaseQuantity) {
            $medicine = Medicine::create(Arr::except($validated, ['purchase_quantity', 'purchased_at']));

            if ($purchaseQuantity > 0) {
                MedicinePurchase::create([
                    'medicine_id' => $medicine->id,
                    'quantity' => $purchaseQuantity,
                    'unit_price' => (float) $medicine->purchase_price,
                    'total_price' => $purchaseQuantity * (float) $medicine->purchase_price,
                    'purchased_at' => $validated['purchased_at'] ?? now(),
                ]);

                $medicine->increment('stock_quantity', $purchaseQuantity);
            }
        });

        return redirect()->route('inventory.index')
            ->with('status', 'Medicine added to inventory and purchase recorded.');
    }

    /**
     * Display the specified medicine.
     */
    public function show(Medicine $inventory): Response
    {
        return Inertia::render('inventory/show', [
            'medicine' => $inventory->load('family')
                ->loadCount(['purchases', 'prescriptionItems', 'overTheCounterSaleItems']),
            'types' => array_map(fn (MedicineType $type) => [
                'value' => $type->value,
                'label' => $type->label(),
            ], MedicineType::cases()),
        ]);
    }

    /**
     * Show the form for editing the specified medicine.
     */
    public function edit(Medicine $inventory): Response
    {
        $expiringSoonThreshold = now()->addDays(30)->endOfDay();
        $expiringMedicines = Medicine::query()
            ->with('family')
            ->whereNotNull('expiration_date')
            ->where('expiration_date', '<=', $expiringSoonThreshold)
            ->orderBy('expiration_date')
            ->get();

        return Inertia::render('inventory/edit', [
            'medicine' => $inventory->load('family'),
            'families' => MedicineFamily::orderBy('name')->get(['id', 'name']),
            'types' => array_map(fn (MedicineType $type) => [
                'value' => $type->value,
                'label' => $type->label(),
            ], MedicineType::cases()),
            'expiringMedicines' => $expiringMedicines,
        ]);
    }

    /**
     * Update the specified medicine.
     */
    public function update(StoreMedicineRequest $request, Medicine $inventory): RedirectResponse
    {
        $validated = $request->validated();
        $validated['unit_price'] = $validated['sale_price'];

        $inventory->update(Arr::except($validated, ['purchase_quantity', 'purchased_at']));

        return redirect()->route('inventory.index')
            ->with('status', 'Medicine updated successfully.');
    }

    /**
     * Remove the specified medicine from the inventory.
     */
    public function destroy(Medicine $inventory): RedirectResponse
    {
        DB::transaction(function () use ($inventory) {
            $inventory->purchases()->delete();
            $inventory->prescriptionItems()->delete();
            $inventory->overTheCounterSaleItems()->delete();
            $inventory->delete();
        });

        return redirect()->route('inventory.index')
            ->with('status', 'Medicine removed from inventory.');
    }
}
