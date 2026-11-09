<?php

namespace App\Http\Controllers;

use App\Enums\MedicineType;
use App\Models\Medicine;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class WarehouseController extends Controller
{
    /**
     * Display the warehouse overview with stock analytics.
     */
    public function index(Request $request): Response
    {
        $medicines = Medicine::query()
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
            })
            ->orderBy('stock_quantity', 'asc')
            ->paginate(15)
            ->withQueryString();

        $summary = DB::table('medicines')->selectRaw(
            'count(*) as total_medicines, '.
            'sum(stock_quantity) as total_units, '.
            'sum(stock_quantity * purchase_price) as total_purchase_value, '.
            'sum(stock_quantity * sale_price) as total_sale_value, '.
            'sum(case when stock_quantity <= reorder_level then 1 else 0 end) as low_stock_count'
        )->first();

        return Inertia::render('warehouse/index', [
            'medicines' => $medicines,
            'filters' => $request->only(['search', 'type']),
            'types' => array_map(fn (MedicineType $type) => [
                'value' => $type->value,
                'label' => $type->label(),
            ], MedicineType::cases()),
            'summary' => [
                'total_medicines' => (int) $summary->total_medicines,
                'total_units' => (int) $summary->total_units,
                'total_purchase_value' => (float) $summary->total_purchase_value,
                'total_sale_value' => (float) $summary->total_sale_value,
                'total_profit' => (float) $summary->total_sale_value - (float) $summary->total_purchase_value,
                'low_stock_count' => (int) $summary->low_stock_count,
            ],
        ]);
    }
}
