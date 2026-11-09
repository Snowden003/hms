<?php

namespace App\Http\Controllers;

use App\Enums\ExpenseCategory;
use App\Models\Expense;
use App\Models\InvoiceItem;
use App\Models\MedicinePurchase;
use Carbon\Carbon;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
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
            'recentExpenses' => Expense::query()
                ->with('user:id,name')
                ->whereBetween('spent_at', [$start, $end])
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

        $recentExpenses = Expense::query()
            ->with('user:id,name')
            ->whereBetween('spent_at', [$start, $end])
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

        return response()->download(
            $fullPath,
            "finance-report-{$period}-" . $start->format('Y-m-d') . '.pdf'
        );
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
     * Get finance summary for the selected period.
     *
     * @return array{
     *     totalRevenue: float,
     *     pharmacyPurchases: float,
     *     operatingExpenses: float,
     *     totalExpenses: float,
     *     grossProfit: float,
     *     netProfit: float,
     *     expenseBreakdown: array<string, float>
     * }
     */
    private function getFinanceSummary(CarbonInterface $start, CarbonInterface $end): array
    {
        $totalRevenue = (float) InvoiceItem::whereBetween('created_at', [$start, $end])->sum('total_price');
        $pharmacyPurchases = (float) MedicinePurchase::whereBetween('purchased_at', [$start, $end])->sum('total_price');
        $operatingExpenses = (float) Expense::whereBetween('spent_at', [$start, $end])->sum('amount');
        $totalExpenses = $pharmacyPurchases + $operatingExpenses;

        $expenseTotals = Expense::query()
            ->select('category', DB::raw('SUM(amount) as total'))
            ->whereBetween('spent_at', [$start, $end])
            ->groupBy('category')
            ->pluck('total', 'category');

        $expenseBreakdown = [];
        foreach (ExpenseCategory::cases() as $category) {
            $expenseBreakdown[$category->value] = (float) ($expenseTotals[$category->value] ?? 0);
        }

        return [
            'totalRevenue' => $totalRevenue,
            'pharmacyPurchases' => $pharmacyPurchases,
            'operatingExpenses' => $operatingExpenses,
            'totalExpenses' => $totalExpenses,
            'grossProfit' => $totalRevenue - $pharmacyPurchases,
            'netProfit' => $totalRevenue - $totalExpenses,
            'expenseBreakdown' => $expenseBreakdown,
        ];
    }
}
