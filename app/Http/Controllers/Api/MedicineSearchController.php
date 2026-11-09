<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Medicine;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MedicineSearchController extends Controller
{
    /**
     * Search medicines by name or code.
     */
    public function __invoke(Request $request): JsonResponse
    {
        $query = $request->input('query');

        $medicines = Medicine::query()
            ->where('stock_quantity', '>', 0)
            ->when($query, function ($q) use ($query) {
                $q->where(function ($sub) use ($query) {
                    $sub->where('name', 'like', "%{$query}%")
                        ->orWhere('code', 'like', "%{$query}%");
                });
            })
            ->orderBy('name')
            ->limit(20)
            ->get(['id', 'name', 'code', 'unit', 'stock_quantity', 'unit_price']);

        return response()->json($medicines);
    }
}
