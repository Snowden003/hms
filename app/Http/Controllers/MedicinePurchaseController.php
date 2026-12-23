<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMedicinePurchaseRequest;
use App\Models\Medicine;
use App\Models\MedicinePurchase;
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
                ->with('medicine')
                ->when($request->input('search'), function ($query, $search) {
                    $query->whereHas('medicine', function ($sub) use ($search) {
                        $sub->where('name', 'like', "%{$search}%")
                            ->orWhere('code', 'like', "%{$search}%");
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
        ]);
    }

    /**
     * Store a newly created medicine purchase and update stock.
     */
    public function store(StoreMedicinePurchaseRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated) {
            /** @var Medicine $medicine */
            $medicine = Medicine::query()->findOrFail($validated['medicine_id']);

            $quantity = (float) $validated['quantity'];
            $unitPrice = (float) $validated['unit_price'];
            $totalPrice = round($quantity * $unitPrice, 2);

            MedicinePurchase::create([
                'medicine_id' => $medicine->id,
                'quantity' => $quantity,
                'unit_price' => $unitPrice,
                'total_price' => $totalPrice,
                'purchased_at' => $validated['purchased_at'] ?? now(),
            ]);

            $medicine->increment('stock_quantity', $quantity);
        });

        return redirect()->route('purchases.index')
            ->with('status', 'Purchase recorded and stock updated.');
    }
}
