<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Medicine;
use App\Models\MedicinePurchase;
use App\Models\OverTheCounterSale;
use App\Models\OverTheCounterSaleItem;
use App\Models\Prescription;
use App\Models\PrescriptionItem;
use App\Services\AI\PurchaseSalesAgent;
use Carbon\Carbon;
use Carbon\CarbonInterface;
use Carbon\CarbonPeriod;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PharmacyDashboardController extends Controller
{
    /**
     * Show the pharmacy dashboard.
     */
    public function __invoke(Request $request): Response
    {
        $period = $this->resolvePeriod($request->query('period'));
        [$start, $end] = $this->getPeriodRange($period);

        return Inertia::render('dashboards/pharmacy', [
            'period' => $period,
            'stats' => $this->getStats($start, $end),
            'totals' => $this->getTotals(),
            'topMedicine' => $this->getTopMedicine($start, $end),
            'inventoryValue' => $this->getInventoryValue(),
            'inventorySaleValue' => $this->getInventorySaleValue(),
            'lowStockMedicines' => Medicine::whereColumn('stock_quantity', '<=', 'reorder_level')
                ->orderBy('stock_quantity')
                ->take(10)
                ->get(),
            'prescriptionQueue' => Prescription::with(['items.medicine', 'visit.patient'])
                ->whereIn('status', ['pending', 'sent'])
                ->latest()
                ->take(10)
                ->get(),
            'pendingDispenses' => Prescription::with(['items.medicine', 'visit.patient'])
                ->where('status', 'sent')
                ->oldest()
                ->take(20)
                ->get(),
            'charts' => $this->getCharts($period),
            'aiAgent' => (new PurchaseSalesAgent)->calculateAll($start, $end),
        ]);
    }

    /**
     * Resolve and validate the requested period.
     */
    private function resolvePeriod(?string $period): string
    {
        return in_array($period, ['daily', 'weekly', 'monthly'], true) ? $period : 'daily';
    }

    /**
     * Get the date range for the selected period.
     *
     * @return array{CarbonInterface, CarbonInterface}
     */
    private function getPeriodRange(string $period): array
    {
        $now = now();

        return match ($period) {
            'weekly' => [$now->copy()->startOfWeek(), $now->copy()->endOfWeek()],
            'monthly' => [$now->copy()->startOfMonth(), $now->copy()->endOfMonth()],
            default => [$now->copy()->startOfDay(), $now->copy()->endOfDay()],
        };
    }

    /**
     * Get core pharmacy stats for the selected period.
     *
     * @return array<string, int|float>
     */
    private function getStats(CarbonInterface $start, CarbonInterface $end): array
    {
        return [
            'prescriptions_dispensed' => Prescription::where('status', 'dispensed')
                ->whereBetween('dispensed_at', [$start, $end])
                ->count(),
            'items_sold' => $this->getItemsSold($start, $end),
            'sales_value' => $this->getSalesValue($start, $end),
            'purchases_value' => (float) MedicinePurchase::whereBetween('purchased_at', [$start, $end])->sum('total_price'),
        ];
    }

    /**
     * Get day/week/month totals for sales and purchases.
     *
     * @return array{sales: array{today: float, week: float, month: float}, purchases: array{today: float, week: float, month: float}}
     */
    private function getTotals(): array
    {
        return [
            'sales' => [
                'today' => $this->getSalesValue(today()->startOfDay(), today()->endOfDay()),
                'week' => $this->getSalesValue(now()->startOfWeek(), now()->endOfWeek()),
                'month' => $this->getSalesValue(now()->startOfMonth(), now()->endOfMonth()),
            ],
            'purchases' => [
                'today' => (float) MedicinePurchase::whereDate('purchased_at', today())->sum('total_price'),
                'week' => (float) MedicinePurchase::whereBetween('purchased_at', [now()->startOfWeek(), now()->endOfWeek()])->sum('total_price'),
                'month' => (float) MedicinePurchase::whereBetween('purchased_at', [now()->startOfMonth(), now()->endOfMonth()])->sum('total_price'),
            ],
        ];
    }

    /**
     * Calculate the total sales value from paid prescription invoices and paid OTC sales in a date range.
     */
    private function getSalesValue(CarbonInterface $start, CarbonInterface $end): float
    {
        $prescriptionSales = (float) DB::table('invoices')
            ->join('prescriptions', 'prescriptions.invoice_id', '=', 'invoices.id')
            ->where('invoices.status', 'paid')
            ->whereBetween('invoices.paid_at', [$start, $end])
            ->sum('invoices.total_amount');

        $otcSales = (float) OverTheCounterSale::query()
            ->whereIn('status', ['paid', 'dispensed'])
            ->whereNotNull('paid_at')
            ->whereBetween('paid_at', [$start, $end])
            ->sum('total_amount');

        return $prescriptionSales + $otcSales;
    }

    /**
     * Count total medicine items sold (paid prescriptions + paid OTC sales) in a date range.
     */
    private function getItemsSold(CarbonInterface $start, CarbonInterface $end): float
    {
        $prescriptionItems = (float) PrescriptionItem::query()
            ->join('prescriptions', 'prescriptions.id', '=', 'prescription_items.prescription_id')
            ->join('invoices', 'prescriptions.invoice_id', '=', 'invoices.id')
            ->where('invoices.status', 'paid')
            ->whereBetween('invoices.paid_at', [$start, $end])
            ->sum('prescription_items.quantity');

        $otcItems = (float) OverTheCounterSaleItem::query()
            ->join('over_the_counter_sales', 'over_the_counter_sales.id', '=', 'over_the_counter_sale_items.over_the_counter_sale_id')
            ->whereIn('over_the_counter_sales.status', ['paid', 'dispensed'])
            ->whereNotNull('over_the_counter_sales.paid_at')
            ->whereBetween('over_the_counter_sales.paid_at', [$start, $end])
            ->sum('over_the_counter_sale_items.quantity');

        return $prescriptionItems + $otcItems;
    }

    /**
     * Get the most sold medicine for the selected period (from paid sales).
     *
     * @return array{name: string, quantity: float}|null
     */
    private function getTopMedicine(CarbonInterface $start, CarbonInterface $end): ?array
    {
        $prescriptionQuantities = PrescriptionItem::query()
            ->join('prescriptions', 'prescriptions.id', '=', 'prescription_items.prescription_id')
            ->join('invoices', 'prescriptions.invoice_id', '=', 'invoices.id')
            ->where('invoices.status', 'paid')
            ->whereBetween('invoices.paid_at', [$start, $end])
            ->selectRaw('prescription_items.medicine_id, SUM(prescription_items.quantity) as total_quantity')
            ->groupBy('prescription_items.medicine_id')
            ->pluck('total_quantity', 'prescription_items.medicine_id');

        $otcQuantities = OverTheCounterSaleItem::query()
            ->join('over_the_counter_sales', 'over_the_counter_sales.id', '=', 'over_the_counter_sale_items.over_the_counter_sale_id')
            ->whereIn('over_the_counter_sales.status', ['paid', 'dispensed'])
            ->whereNotNull('over_the_counter_sales.paid_at')
            ->whereBetween('over_the_counter_sales.paid_at', [$start, $end])
            ->selectRaw('over_the_counter_sale_items.medicine_id, SUM(over_the_counter_sale_items.quantity) as total_quantity')
            ->groupBy('over_the_counter_sale_items.medicine_id')
            ->pluck('total_quantity', 'over_the_counter_sale_items.medicine_id');

        $merged = [];

        foreach ($prescriptionQuantities as $medicineId => $qty) {
            $merged[$medicineId] = (float) $qty;
        }

        foreach ($otcQuantities as $medicineId => $qty) {
            if (isset($merged[$medicineId])) {
                $merged[$medicineId] += (float) $qty;
            } else {
                $merged[$medicineId] = (float) $qty;
            }
        }

        if ($merged === []) {
            return null;
        }

        arsort($merged);
        $medicineId = array_key_first($merged);
        $medicine = Medicine::find($medicineId);

        if ($medicine === null) {
            return null;
        }

        return [
            'name' => $medicine->name,
            'quantity' => $merged[$medicineId],
        ];
    }

    /**
     * Calculate the total purchase cost of medicines currently in stock.
     */
    private function getInventoryValue(): float
    {
        return round((float) Medicine::query()
            ->where('stock_quantity', '>', 0)
            ->select(DB::raw('COALESCE(SUM(stock_quantity * purchase_price), 0) as total'))
            ->value('total'), 2);
    }

    /**
     * Calculate the expected selling value of medicines currently in stock.
     */
    private function getInventorySaleValue(): float
    {
        return round((float) Medicine::query()
            ->where('stock_quantity', '>', 0)
            ->select(DB::raw('COALESCE(SUM(stock_quantity * sale_price), 0) as total'))
            ->value('total'), 2);
    }

    /**
     * Get time-series chart data for sales and purchases.
     *
     * @return array{labels: string[], sales: float[], purchases: float[]}
     */
    private function getCharts(string $period): array
    {
        $now = now();

        [$interval, $format, $count] = match ($period) {
            'weekly' => ['1 week', 'Y-m-d', 12],
            'monthly' => ['1 month', 'Y-m', 12],
            default => ['1 day', 'Y-m-d', 14],
        };

        $windowStart = match ($period) {
            'weekly' => $now->copy()->subWeeks($count)->startOfWeek(),
            'monthly' => $now->copy()->subMonths($count)->startOfMonth(),
            default => $now->copy()->subDays($count)->startOfDay(),
        };

        $periodRange = CarbonPeriod::create($windowStart, $interval, $now->copy()->endOfDay());

        $buckets = [];
        foreach ($periodRange as $date) {
            $key = match ($period) {
                'weekly' => $date->copy()->startOfWeek()->format($format),
                'monthly' => $date->copy()->startOfMonth()->format($format),
                default => $date->format($format),
            };

            $buckets[$key] = ['sales' => 0.0, 'purchases' => 0.0];
        }

        // Aggregate sales from paid prescription invoices.
        DB::table('invoices')
            ->select('invoices.paid_at', 'invoices.total_amount')
            ->join('prescriptions', 'prescriptions.invoice_id', '=', 'invoices.id')
            ->where('invoices.status', 'paid')
            ->whereDate('invoices.paid_at', '>=', $windowStart)
            ->orderBy('invoices.paid_at')
            ->chunk(500, function ($invoices) use (&$buckets, $period): void {
                foreach ($invoices as $invoice) {
                    $key = $this->dateKey($invoice->paid_at, $period);
                    if (isset($buckets[$key])) {
                        $buckets[$key]['sales'] += (float) $invoice->total_amount;
                    }
                }
            });

        // Aggregate sales from paid OTC sales.
        OverTheCounterSale::query()
            ->select('paid_at', 'total_amount')
            ->whereIn('status', ['paid', 'dispensed'])
            ->whereNotNull('paid_at')
            ->whereDate('paid_at', '>=', $windowStart)
            ->orderBy('paid_at')
            ->chunk(500, function ($sales) use (&$buckets, $period): void {
                foreach ($sales as $sale) {
                    $key = $this->dateKey($sale->paid_at, $period);
                    if (isset($buckets[$key])) {
                        $buckets[$key]['sales'] += (float) $sale->total_amount;
                    }
                }
            });

        // Aggregate purchases.
        MedicinePurchase::query()
            ->select('purchased_at', 'total_price')
            ->whereDate('purchased_at', '>=', $windowStart)
            ->orderBy('purchased_at')
            ->chunk(500, function ($purchases) use (&$buckets, $period): void {
                foreach ($purchases as $purchase) {
                    $key = $this->dateKey($purchase->purchased_at, $period);
                    if (isset($buckets[$key])) {
                        $buckets[$key]['purchases'] += (float) $purchase->total_price;
                    }
                }
            });

        $labels = array_keys($buckets);

        $labelFormatter = match ($period) {
            'weekly' => fn (string $key): string => Carbon::createFromFormat('Y-m-d', $key)->format('M d'),
            'monthly' => fn (string $key): string => Carbon::createFromFormat('Y-m', $key)->format('M Y'),
            default => fn (string $key): string => Carbon::createFromFormat('Y-m-d', $key)->format('M d'),
        };

        return [
            'labels' => array_map($labelFormatter, $labels),
            'sales' => array_values(array_map(fn (array $b): float => $b['sales'], $buckets)),
            'purchases' => array_values(array_map(fn (array $b): float => $b['purchases'], $buckets)),
        ];
    }

    /**
     * Generate a bucket key for a date based on the requested period.
     */
    private function dateKey(CarbonInterface|string $date, string $period): string
    {
        $carbon = is_string($date) ? Carbon::parse($date) : $date;

        return match ($period) {
            'weekly' => $carbon->copy()->startOfWeek()->format('Y-m-d'),
            'monthly' => $carbon->copy()->startOfMonth()->format('Y-m'),
            default => $carbon->format('Y-m-d'),
        };
    }
}
