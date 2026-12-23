<?php

namespace App\Services\AI;

use App\Models\MedicinePurchase;
use App\Models\OverTheCounterSale;
use App\Models\OverTheCounterSaleItem;
use App\Models\PrescriptionItem;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;

class PurchaseSalesAgent
{
    /**
     * Calculate comprehensive purchase and sales metrics for the AI agent dashboard card.
     *
     * @return array{
     *     provider: string,
     *     totalSales: float,
     *     totalPurchases: float,
     *     netProfit: float,
     *     profitMargin: float,
     *     salesBreakdown: array{prescription: float, overTheCounter: float},
     *     purchasesBreakdown: array{total: float},
     *     transactionCounts: array{sales: int, purchases: int},
     *     averageSaleValue: float,
     *     averagePurchaseValue: float,
     *     unpaidSales: float,
     *     topMedicinesByRevenue: array<int, array{name: string, revenue: float}>,
     *     generatedAt: string
     * }
     */
    public function calculateAll(CarbonInterface $start, CarbonInterface $end): array
    {
        $prescriptionSales = (float) DB::table('invoices')
            ->join('prescriptions', 'prescriptions.invoice_id', '=', 'invoices.id')
            ->where('invoices.status', 'paid')
            ->whereBetween('invoices.paid_at', [$start, $end])
            ->sum('invoices.total_amount');

        $overTheCounterSales = (float) OverTheCounterSale::query()
            ->whereIn('status', ['paid', 'dispensed'])
            ->whereNotNull('paid_at')
            ->whereBetween('paid_at', [$start, $end])
            ->sum('total_amount');

        $totalSales = $prescriptionSales + $overTheCounterSales;

        $totalPurchases = (float) MedicinePurchase::query()
            ->whereBetween('purchased_at', [$start, $end])
            ->sum('total_price');

        $netProfit = $totalSales - $totalPurchases;
        $profitMargin = $totalSales > 0 ? ($netProfit / $totalSales) * 100 : 0.0;

        $prescriptionSalesCount = DB::table('invoices')
            ->join('prescriptions', 'prescriptions.invoice_id', '=', 'invoices.id')
            ->where('invoices.status', 'paid')
            ->whereBetween('invoices.paid_at', [$start, $end])
            ->count();

        $overTheCounterSalesCount = OverTheCounterSale::query()
            ->whereIn('status', ['paid', 'dispensed'])
            ->whereNotNull('paid_at')
            ->whereBetween('paid_at', [$start, $end])
            ->count();

        $salesCount = $prescriptionSalesCount + $overTheCounterSalesCount;

        $purchasesCount = MedicinePurchase::query()
            ->whereBetween('purchased_at', [$start, $end])
            ->count();

        $averageSaleValue = $salesCount > 0 ? $totalSales / $salesCount : 0.0;
        $averagePurchaseValue = $purchasesCount > 0 ? $totalPurchases / $purchasesCount : 0.0;

        $unpaidPrescriptionSales = (float) DB::table('invoices')
            ->join('prescriptions', 'prescriptions.invoice_id', '=', 'invoices.id')
            ->where('invoices.status', '!=', 'paid')
            ->whereBetween('invoices.created_at', [$start, $end])
            ->sum('invoices.total_amount');

        $unpaidOtcSales = (float) OverTheCounterSale::query()
            ->where('status', '!=', 'paid')
            ->whereBetween('created_at', [$start, $end])
            ->sum('total_amount');

        $unpaidSales = $unpaidPrescriptionSales + $unpaidOtcSales;

        $prescriptionRevenues = PrescriptionItem::query()
            ->join('prescriptions', 'prescriptions.id', '=', 'prescription_items.prescription_id')
            ->join('invoices', 'prescriptions.invoice_id', '=', 'invoices.id')
            ->join('medicines', 'medicines.id', '=', 'prescription_items.medicine_id')
            ->where('invoices.status', 'paid')
            ->whereBetween('invoices.paid_at', [$start, $end])
            ->select('medicines.name', DB::raw('SUM(prescription_items.quantity * medicines.unit_price) as revenue'))
            ->groupBy('medicines.id', 'medicines.name')
            ->get();

        $otcRevenues = OverTheCounterSaleItem::query()
            ->join('over_the_counter_sales', 'over_the_counter_sales.id', '=', 'over_the_counter_sale_items.over_the_counter_sale_id')
            ->join('medicines', 'medicines.id', '=', 'over_the_counter_sale_items.medicine_id')
            ->whereIn('over_the_counter_sales.status', ['paid', 'dispensed'])
            ->whereNotNull('over_the_counter_sales.paid_at')
            ->whereBetween('over_the_counter_sales.paid_at', [$start, $end])
            ->select('medicines.name', DB::raw('SUM(over_the_counter_sale_items.quantity * over_the_counter_sale_items.unit_price) as revenue'))
            ->groupBy('medicines.id', 'medicines.name')
            ->get();

        $medicinesRevenueMap = [];
        foreach ($prescriptionRevenues as $item) {
            $medicinesRevenueMap[$item->name] = ($medicinesRevenueMap[$item->name] ?? 0) + (float) $item->revenue;
        }
        foreach ($otcRevenues as $item) {
            $medicinesRevenueMap[$item->name] = ($medicinesRevenueMap[$item->name] ?? 0) + (float) $item->revenue;
        }

        arsort($medicinesRevenueMap);
        $topMedicinesByRevenue = [];
        foreach (array_slice($medicinesRevenueMap, 0, 5, true) as $name => $revenue) {
            $topMedicinesByRevenue[] = [
                'name' => (string) $name,
                'revenue' => (float) $revenue,
            ];
        }

        return [
            'provider' => (string) config('services.ai.provider', 'IteraCompute'),
            'totalSales' => $totalSales,
            'totalPurchases' => $totalPurchases,
            'netProfit' => $netProfit,
            'profitMargin' => $profitMargin,
            'salesBreakdown' => [
                'prescription' => $prescriptionSales,
                'overTheCounter' => $overTheCounterSales,
            ],
            'purchasesBreakdown' => [
                'total' => $totalPurchases,
            ],
            'transactionCounts' => [
                'sales' => $salesCount,
                'purchases' => $purchasesCount,
            ],
            'averageSaleValue' => $averageSaleValue,
            'averagePurchaseValue' => $averagePurchaseValue,
            'unpaidSales' => $unpaidSales,
            'topMedicinesByRevenue' => $topMedicinesByRevenue,
            'generatedAt' => now()->toIso8601String(),
        ];
    }
}
