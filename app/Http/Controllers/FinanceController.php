<?php

namespace App\Http\Controllers;

use App\Enums\ExpenseCategory;
use App\Enums\InvoiceItemType;
use App\Enums\UserRole;
use App\Models\Expense;
use App\Models\InvoiceItem;
use App\Models\Medicine;
use App\Models\MedicinePurchase;
use App\Models\OverTheCounterSale;
use App\Models\OverTheCounterSaleItem;
use App\Models\PrescriptionItem;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder as EloquentBuilder;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\LaravelPdf\Facades\Pdf;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class FinanceController extends Controller
{
    /**
     * Show the finance overview page.
     */
    public function __invoke(Request $request): Response
    {
        $period = $this->resolvePeriod($request->query('period'));
        [$start, $end] = $this->getPeriodRange($period);

        return Inertia::render('finance/index', [
            'period' => $period,
            'finance' => $this->getFinanceSummary($start, $end),
            'recentExpenses' => $this->applyDateRange(
                Expense::query()->with('user:id,name'),
                'spent_at',
                $start,
                $end,
            )
                ->latest('spent_at')
                ->take(10)
                ->get(),
            'expenseCategories' => array_map(
                fn (ExpenseCategory $category) => ['value' => $category->value, 'label' => $category->label()],
                ExpenseCategory::cases()
            ),
        ]);
    }

    /**
     * Download a PDF finance report for the selected period.
     */
    public function pdf(Request $request): BinaryFileResponse
    {
        $period = $this->resolvePeriod($request->query('period'));
        [$start, $end] = $this->getPeriodRange($period);
        $finance = $this->getFinanceSummary($start, $end);

        $recentExpenses = $this->applyDateRange(
            Expense::query()->with('user:id,name'),
            'spent_at',
            $start,
            $end,
        )
            ->latest('spent_at')
            ->get();

        $path = "reports/finance-{$period}-".now()->format('YmdHis').'.pdf';
        $fullPath = Storage::disk('public')->path($path);
        $directory = dirname($fullPath);

        if (! is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        Pdf::view('pdfs.finance-report', [
            'period' => $period,
            'start' => $start,
            'end' => $end,
            'finance' => $finance,
            'recentExpenses' => $recentExpenses,
        ])
            ->paperSize(210, 297, 'mm')
            ->save($fullPath);

        $dateSuffix = $start?->format('Y-m-d') ?? 'all-time';

        return response()->download(
            $fullPath,
            "finance-report-{$period}-{$dateSuffix}.pdf"
        );
    }

    /**
     * Resolve and validate the requested period.
     */
    private function resolvePeriod(?string $period): string
    {
        return in_array($period, ['daily', 'weekly', 'monthly', 'all'], true) ? $period : 'daily';
    }

    /**
     * Get the date range for the selected period.
     *
     * @return array{?CarbonInterface, ?CarbonInterface}
     */
    private function getPeriodRange(string $period): array
    {
        $now = now();

        return match ($period) {
            'weekly' => [$now->copy()->startOfWeek(), $now->copy()->endOfWeek()],
            'monthly' => [$now->copy()->startOfMonth(), $now->copy()->endOfMonth()],
            'all' => [null, null],
            default => [$now->copy()->startOfDay(), $now->copy()->endOfDay()],
        };
    }

    /**
     * Apply an optional date range filter to a query builder.
     *
     * @template TBuilder of EloquentBuilder|QueryBuilder
     *
     * @param  TBuilder  $query
     * @return TBuilder
     */
    private function applyDateRange(EloquentBuilder|QueryBuilder $query, string $column, ?CarbonInterface $start, ?CarbonInterface $end): EloquentBuilder|QueryBuilder
    {
        if ($start !== null && $end !== null) {
            $query->whereBetween($column, [$start, $end]);
        }

        return $query;
    }

    /**
     * Get finance summary for the selected period.
     *
     * @return array{
     *     totalRevenue: float,
     *     medicineSales: array{total: float, prescription: float, overTheCounter: float, prescriptionCount: int, overTheCounterCount: int, cost: float, profit: float},
     *     consultationFees: array{total: float, count: int},
     *     labRevenue: float,
     *     pharmacyPurchases: float,
     *     purchaseCount: int,
     *     operatingExpenses: float,
     *     doctorSharesTotal: float,
     *     totalExpenses: float,
     *     grossProfit: float,
     *     netProfit: float,
     *     inventoryValuation: array{medicineCount: int, totalUnits: int, purchaseValue: float, saleValue: float, potentialProfit: float},
     *     expenseBreakdown: array<string, float>,
     *     doctorShares: array<int, array{id: int, name: string, share_percentage: float, consultation_count: int, consultation_revenue: float, share_amount: float}>,
     *     medicineSalesDetails: array<int, array{name: string, quantity: float, revenue: float, cost: float, profit: float}>,
     *     medicinePurchaseDetails: array<int, array{name: string, quantity: float, cost: float, purchases: int, purchase_price: float, sale_price: float, expected_sale_value: float, expected_profit: float}>
     * }
     */
    private function getFinanceSummary(?CarbonInterface $start, ?CarbonInterface $end): array
    {
        $invoiceTotals = [];
        $invoiceCounts = [];

        $this->applyDateRange(InvoiceItem::query(), 'created_at', $start, $end)
            ->select('type', DB::raw('SUM(total_price) as total'), DB::raw('COUNT(*) as count'))
            ->groupBy('type')
            ->get()
            ->each(function (InvoiceItem $item) use (&$invoiceTotals, &$invoiceCounts): void {
                $type = $item->type instanceof InvoiceItemType ? $item->type->value : (string) $item->type;
                $invoiceTotals[$type] = (float) $item->total;
                $invoiceCounts[$type] = (int) $item->count;
            });

        $consultationFees = round($invoiceTotals[InvoiceItemType::Visit->value] ?? 0.0, 2);
        $prescriptionMedicineSales = round($invoiceTotals[InvoiceItemType::Pharmacy->value] ?? 0.0, 2);
        $labRevenue = round($invoiceTotals[InvoiceItemType::Lab->value] ?? 0.0, 2);

        $paidOtcQuery = $this->applyDateRange(
            OverTheCounterSale::query()
                ->whereIn('status', ['paid', 'dispensed'])
                ->whereNotNull('paid_at'),
            'paid_at',
            $start,
            $end,
        );

        $overTheCounterSales = round((float) (clone $paidOtcQuery)->sum('total_amount'), 2);
        $overTheCounterSalesCount = (clone $paidOtcQuery)->count();

        $medicineSalesTotal = round($prescriptionMedicineSales + $overTheCounterSales, 2);
        $totalRevenue = round(array_sum($invoiceTotals) + $overTheCounterSales, 2);

        $purchaseQuery = $this->applyDateRange(
            MedicinePurchase::query()->when(
                Schema::hasColumn('medicine_purchases', 'voided_at'),
                fn ($query) => $query->whereNull('voided_at'),
            ),
            'purchased_at',
            $start,
            $end,
        );

        $pharmacyPurchases = round((float) (clone $purchaseQuery)->sum('total_price'), 2);
        $purchaseCount = (clone $purchaseQuery)->count();

        $operatingExpenses = round((float) $this->applyDateRange(
            Expense::query(),
            'spent_at',
            $start,
            $end,
        )->sum('amount'), 2);

        $doctorShares = $this->getDoctorShares($start, $end);
        $doctorSharesTotal = round(array_sum(array_column($doctorShares, 'share_amount')), 2);

        $totalExpenses = round($pharmacyPurchases + $operatingExpenses + $doctorSharesTotal, 2);

        $expenseTotals = $this->applyDateRange(
            Expense::query(),
            'spent_at',
            $start,
            $end,
        )
            ->select('category', DB::raw('SUM(amount) as total'))
            ->groupBy('category')
            ->pluck('total', 'category');

        $expenseBreakdown = [];
        foreach (ExpenseCategory::cases() as $category) {
            $expenseBreakdown[$category->value] = round((float) ($expenseTotals[$category->value] ?? 0), 2);
        }

        $medicineSalesDetails = $this->getMedicineSalesDetails($start, $end);
        $medicineSalesCost = round(array_sum(array_column($medicineSalesDetails, 'cost')), 2);

        return [
            'totalRevenue' => $totalRevenue,
            'medicineSales' => [
                'total' => $medicineSalesTotal,
                'prescription' => $prescriptionMedicineSales,
                'overTheCounter' => $overTheCounterSales,
                'prescriptionCount' => $invoiceCounts[InvoiceItemType::Pharmacy->value] ?? 0,
                'overTheCounterCount' => $overTheCounterSalesCount,
                'cost' => $medicineSalesCost,
                'profit' => round($medicineSalesTotal - $medicineSalesCost, 2),
            ],
            'consultationFees' => [
                'total' => $consultationFees,
                'count' => $invoiceCounts[InvoiceItemType::Visit->value] ?? 0,
            ],
            'labRevenue' => $labRevenue,
            'pharmacyPurchases' => $pharmacyPurchases,
            'purchaseCount' => $purchaseCount,
            'operatingExpenses' => $operatingExpenses,
            'doctorSharesTotal' => $doctorSharesTotal,
            'totalExpenses' => $totalExpenses,
            'grossProfit' => round($totalRevenue - $pharmacyPurchases, 2),
            'netProfit' => round($totalRevenue - $totalExpenses, 2),
            'inventoryValuation' => $this->getInventoryValuation(),
            'expenseBreakdown' => $expenseBreakdown,
            'doctorShares' => $doctorShares,
            'medicineSalesDetails' => $medicineSalesDetails,
            'medicinePurchaseDetails' => $this->getMedicinePurchaseDetails($start, $end),
        ];
    }

    /**
     * Get current in-stock pharmacy inventory valuation at purchase and selling prices.
     *
     * @return array{medicineCount: int, totalUnits: int|float, purchaseValue: float, saleValue: float, potentialProfit: float}
     */
    private function getInventoryValuation(): array
    {
        $totals = Medicine::query()
            ->where('stock_quantity', '>', 0)
            ->selectRaw(
                'COUNT(*) as medicine_count, '.
                'COALESCE(SUM(stock_quantity), 0) as total_units, '.
                'COALESCE(SUM(stock_quantity * purchase_price), 0) as purchase_value, '.
                'COALESCE(SUM(stock_quantity * sale_price), 0) as sale_value'
            )
            ->first();

        $totalUnits = round((float) ($totals->total_units ?? 0), 2);
        $purchaseValue = round((float) ($totals->purchase_value ?? 0), 2);
        $saleValue = round((float) ($totals->sale_value ?? 0), 2);

        return [
            'medicineCount' => (int) ($totals->medicine_count ?? 0),
            'totalUnits' => fmod($totalUnits, 1.0) === 0.0 ? (int) $totalUnits : $totalUnits,
            'purchaseValue' => $purchaseValue,
            'saleValue' => $saleValue,
            'potentialProfit' => round($saleValue - $purchaseValue, 2),
        ];
    }

    /**
     * Get consultation revenue and payable share for every doctor.
     *
     * @return array<int, array{id: int, name: string, share_percentage: float, consultation_count: int, consultation_revenue: float, share_amount: float}>
     */
    private function getDoctorShares(?CarbonInterface $start, ?CarbonInterface $end): array
    {
        $consultationTotals = $this->applyDateRange(
            InvoiceItem::query()
                ->join('invoices', 'invoices.id', '=', 'invoice_items.invoice_id')
                ->join('visits', 'visits.id', '=', 'invoices.visit_id')
                ->where('invoice_items.type', InvoiceItemType::Visit->value)
                ->whereNotNull('visits.doctor_id'),
            'invoice_items.created_at',
            $start,
            $end,
        )
            ->select(
                'visits.doctor_id',
                DB::raw('COUNT(*) as consultation_count'),
                DB::raw('SUM(invoice_items.total_price) as consultation_revenue'),
            )
            ->groupBy('visits.doctor_id')
            ->get()
            ->keyBy('doctor_id');

        return User::query()
            ->where('role', UserRole::Doctor)
            ->orderBy('name')
            ->get(['id', 'name', 'share_percentage'])
            ->map(function (User $doctor) use ($consultationTotals): array {
                $totals = $consultationTotals->get($doctor->id);
                $consultationRevenue = (float) ($totals->consultation_revenue ?? 0);
                $sharePercentage = (float) $doctor->share_percentage;

                return [
                    'id' => $doctor->id,
                    'name' => $doctor->name,
                    'share_percentage' => $sharePercentage,
                    'consultation_count' => (int) ($totals->consultation_count ?? 0),
                    'consultation_revenue' => $consultationRevenue,
                    'share_amount' => round($consultationRevenue * $sharePercentage / 100, 2),
                ];
            })
            ->sortByDesc('consultation_revenue')
            ->values()
            ->all();
    }

    /**
     * Get per-medicine sales totals from prescription billing and paid OTC sales.
     *
     * @return array<int, array{name: string, quantity: float, revenue: float, cost: float, profit: float}>
     */
    private function getMedicineSalesDetails(?CarbonInterface $start, ?CarbonInterface $end): array
    {
        $sales = [];
        $prescriptionItemClass = PrescriptionItem::class;

        $this->applyDateRange(
            InvoiceItem::query()
                ->leftJoin('prescription_items', function ($join) use ($prescriptionItemClass): void {
                    $join->on('prescription_items.id', '=', 'invoice_items.billable_id')
                        ->where('invoice_items.billable_type', '=', $prescriptionItemClass);
                })
                ->leftJoin('medicines', 'medicines.id', '=', 'prescription_items.medicine_id')
                ->where('invoice_items.type', InvoiceItemType::Pharmacy->value),
            'invoice_items.created_at',
            $start,
            $end,
        )
            ->select(
                'invoice_items.description',
                DB::raw('SUM(invoice_items.quantity) as quantity'),
                DB::raw('SUM(invoice_items.total_price) as revenue'),
                DB::raw('SUM(invoice_items.quantity * COALESCE(medicines.purchase_price, 0)) as cost'),
            )
            ->groupBy('invoice_items.description')
            ->get()
            ->each(function (InvoiceItem $item) use (&$sales): void {
                $name = (string) $item->description;
                $sales[$name] ??= ['name' => $name, 'quantity' => 0.0, 'revenue' => 0.0, 'cost' => 0.0, 'profit' => 0.0];
                $sales[$name]['quantity'] += (float) $item->quantity;
                $sales[$name]['revenue'] += (float) $item->revenue;
                $sales[$name]['cost'] += (float) $item->cost;
                $sales[$name]['profit'] = round($sales[$name]['revenue'] - $sales[$name]['cost'], 2);
            });

        $this->applyDateRange(
            OverTheCounterSaleItem::query()
                ->join('over_the_counter_sales', 'over_the_counter_sales.id', '=', 'over_the_counter_sale_items.over_the_counter_sale_id')
                ->join('medicines', 'medicines.id', '=', 'over_the_counter_sale_items.medicine_id')
                ->whereIn('over_the_counter_sales.status', ['paid', 'dispensed'])
                ->whereNotNull('over_the_counter_sales.paid_at'),
            'over_the_counter_sales.paid_at',
            $start,
            $end,
        )
            ->select(
                'medicines.name',
                DB::raw('SUM(over_the_counter_sale_items.quantity) as quantity'),
                DB::raw('SUM(over_the_counter_sale_items.total_price) as revenue'),
                DB::raw('SUM(over_the_counter_sale_items.quantity * medicines.purchase_price) as cost'),
            )
            ->groupBy('medicines.id', 'medicines.name')
            ->get()
            ->each(function (OverTheCounterSaleItem $item) use (&$sales): void {
                $name = (string) $item->name;
                $sales[$name] ??= ['name' => $name, 'quantity' => 0.0, 'revenue' => 0.0, 'cost' => 0.0, 'profit' => 0.0];
                $sales[$name]['quantity'] += (float) $item->quantity;
                $sales[$name]['revenue'] += (float) $item->revenue;
                $sales[$name]['cost'] += (float) $item->cost;
                $sales[$name]['profit'] = round($sales[$name]['revenue'] - $sales[$name]['cost'], 2);
            });

        usort($sales, fn (array $a, array $b): int => $b['revenue'] <=> $a['revenue']);

        return array_values($sales);
    }

    /**
     * Get per-medicine purchase totals and expected selling values for the selected period.
     *
     * @return array<int, array{name: string, quantity: float, cost: float, purchases: int, purchase_price: float, sale_price: float, expected_sale_value: float, expected_profit: float}>
     */
    private function getMedicinePurchaseDetails(?CarbonInterface $start, ?CarbonInterface $end): array
    {
        return $this->applyDateRange(
            MedicinePurchase::query()
                ->join('medicines', 'medicines.id', '=', 'medicine_purchases.medicine_id')
                ->when(
                    Schema::hasColumn('medicine_purchases', 'voided_at'),
                    fn ($query) => $query->whereNull('medicine_purchases.voided_at'),
                ),
            'medicine_purchases.purchased_at',
            $start,
            $end,
        )
            ->select(
                'medicines.name',
                'medicines.purchase_price',
                'medicines.sale_price',
                DB::raw('SUM(medicine_purchases.quantity) as quantity'),
                DB::raw('SUM(medicine_purchases.total_price) as cost'),
                DB::raw('SUM(medicine_purchases.quantity * medicines.sale_price) as expected_sale_value'),
                DB::raw('COUNT(*) as purchases'),
            )
            ->groupBy('medicines.id', 'medicines.name', 'medicines.purchase_price', 'medicines.sale_price')
            ->orderByDesc('cost')
            ->get()
            ->map(function (MedicinePurchase $purchase): array {
                $cost = round((float) $purchase->cost, 2);
                $expectedSaleValue = round((float) $purchase->expected_sale_value, 2);

                return [
                    'name' => (string) $purchase->name,
                    'quantity' => (float) $purchase->quantity,
                    'cost' => $cost,
                    'purchases' => (int) $purchase->purchases,
                    'purchase_price' => (float) $purchase->purchase_price,
                    'sale_price' => (float) $purchase->sale_price,
                    'expected_sale_value' => $expectedSaleValue,
                    'expected_profit' => round($expectedSaleValue - $cost, 2),
                ];
            })
            ->all();
    }
}
