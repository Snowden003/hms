<?php

namespace App\Http\Controllers\Dashboard;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Expense;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\LabTest;
use App\Models\Medicine;
use App\Models\Patient;
use App\Models\Prescription;
use App\Models\User;
use App\Models\Visit;
use Carbon\CarbonInterface;
use Carbon\CarbonPeriod;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    /**
     * Show the admin dashboard with system-wide statistics.
     */
    public function __invoke(Request $request): Response
    {
        $period = $this->resolvePeriod($request->query('period'));
        [$start, $end] = $this->getPeriodRange($period);

        return Inertia::render('dashboards/admin', [
            'period' => $period,
            'systemStats' => $this->getSystemStats(),
            'periodStats' => $this->getPeriodStats($start, $end),
            'financialOverview' => $this->getFinancialOverview($start, $end),
            'departmentActivity' => $this->getDepartmentActivity($start, $end),
            'staffSummary' => $this->getStaffSummary(),
            'recentActivity' => Inertia::defer(fn () => $this->getRecentActivity()),
            'charts' => Inertia::defer(fn () => $this->getCharts($period)),
            'inventoryAlerts' => $this->getInventoryAlerts(),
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
     * Get system-wide totals (all-time counts).
     *
     * @return array<string, int>
     */
    private function getSystemStats(): array
    {
        return [
            'total_patients' => Patient::count(),
            'total_visits' => Visit::count(),
            'total_invoices' => Invoice::count(),
            'total_staff' => User::count(),
            'total_medicines' => Medicine::count(),
            'total_lab_tests' => LabTest::count(),
            'total_prescriptions' => Prescription::count(),
        ];
    }

    /**
     * Get stats for the selected period.
     *
     * @return array<string, int|float>
     */
    private function getPeriodStats(CarbonInterface $start, CarbonInterface $end): array
    {
        return [
            'new_patients' => Patient::whereBetween('created_at', [$start, $end])->count(),
            'new_visits' => Visit::whereBetween('created_at', [$start, $end])->count(),
            'completed_visits' => Visit::whereBetween('completed_at', [$start, $end])->count(),
            'waiting_patients' => Visit::where('status', 'waiting')->count(),
            'in_progress_patients' => Visit::where('status', 'in-progress')->count(),
            'emergency_visits' => Visit::whereBetween('created_at', [$start, $end])
                ->where('service_type', 'emergency')
                ->count(),
            'prescriptions_written' => Prescription::whereBetween('created_at', [$start, $end])->count(),
            'prescriptions_dispensed' => Prescription::whereBetween('created_at', [$start, $end])
                ->where('status', 'dispensed')
                ->count(),
            'lab_tests_ordered' => LabTest::whereBetween('created_at', [$start, $end])->count(),
            'lab_tests_completed' => LabTest::whereBetween('created_at', [$start, $end])
                ->whereNotNull('completed_at')
                ->count(),
        ];
    }

    /**
     * Get financial overview for the selected period.
     *
     * @return array<string, float>
     */
    private function getFinancialOverview(CarbonInterface $start, CarbonInterface $end): array
    {
        $totalInvoiced = (float) Invoice::whereBetween('created_at', [$start, $end])->sum('total_amount');
        $totalCollected = (float) Invoice::whereBetween('created_at', [$start, $end])->sum('paid_amount');
        $totalExpenses = (float) Expense::whereBetween('spent_at', [$start, $end])->sum('amount');
        $pendingReceivables = (float) Invoice::where('status', '!=', 'paid')
            ->sum(DB::raw('total_amount - paid_amount'));

        $revenueByType = InvoiceItem::query()
            ->select('type', DB::raw('SUM(total_price) as total'))
            ->whereBetween('created_at', [$start, $end])
            ->groupBy('type')
            ->pluck('total', 'type')
            ->toArray();

        return [
            'total_invoiced' => $totalInvoiced,
            'total_collected' => $totalCollected,
            'total_expenses' => $totalExpenses,
            'net_profit' => $totalCollected - $totalExpenses,
            'pending_receivables' => $pendingReceivables,
            'revenue_visits' => (float) ($revenueByType['visit'] ?? 0),
            'revenue_pharmacy' => (float) ($revenueByType['pharmacy'] ?? 0),
            'revenue_lab' => (float) ($revenueByType['lab'] ?? 0),
        ];
    }

    /**
     * Get department activity metrics for the selected period.
     *
     * @return array<string, array<string, int|float>>
     */
    private function getDepartmentActivity(CarbonInterface $start, CarbonInterface $end): array
    {
        return [
            'reception' => [
                'check_ins' => Visit::whereBetween('checked_in_at', [$start, $end])->count(),
                'registrations' => Patient::whereBetween('created_at', [$start, $end])->count(),
                'invoices_created' => Invoice::whereBetween('created_at', [$start, $end])->count(),
                'payments_collected' => Invoice::whereBetween('paid_at', [$start, $end])->count(),
            ],
            'doctor' => [
                'consultations' => Visit::whereBetween('created_at', [$start, $end])
                    ->whereNotNull('doctor_id')
                    ->count(),
                'prescriptions' => Prescription::whereBetween('created_at', [$start, $end])->count(),
                'lab_orders' => LabTest::whereBetween('created_at', [$start, $end])
                    ->whereNotNull('doctor_id')
                    ->count(),
                'completed' => Visit::whereBetween('completed_at', [$start, $end])->count(),
            ],
            'pharmacy' => [
                'dispensed' => Prescription::whereBetween('created_at', [$start, $end])
                    ->where('status', 'dispensed')
                    ->count(),
                'pending' => Prescription::where('status', 'sent')->count(),
                'low_stock_items' => Medicine::whereColumn('stock_quantity', '<=', 'reorder_level')->count(),
            ],
            'laboratory' => [
                'tests_ordered' => LabTest::whereBetween('created_at', [$start, $end])->count(),
                'tests_completed' => LabTest::whereBetween('created_at', [$start, $end])
                    ->whereNotNull('completed_at')
                    ->count(),
                'samples_pending' => LabTest::whereNull('sample_collected_at')
                    ->whereNull('completed_at')
                    ->count(),
            ],
        ];
    }

    /**
     * Get staff summary by role.
     *
     * @return array<string, int>
     */
    private function getStaffSummary(): array
    {
        $counts = User::query()
            ->select('role', DB::raw('COUNT(*) as count'))
            ->groupBy('role')
            ->pluck('count', 'role')
            ->toArray();

        return [
            'admins' => $counts[UserRole::Admin->value] ?? 0,
            'receptionists' => $counts[UserRole::Receptionist->value] ?? 0,
            'doctors' => $counts[UserRole::Doctor->value] ?? 0,
            'pharmacists' => $counts[UserRole::Pharmacist->value] ?? 0,
            'lab_technicians' => $counts[UserRole::LabTechnician->value] ?? 0,
            'total' => array_sum($counts),
        ];
    }

    /**
     * Get recent activity across the system.
     *
     * @return array<string, mixed>
     */
    private function getRecentActivity(): array
    {
        return [
            'recent_visits' => Visit::with(['patient', 'doctor'])
                ->latest()
                ->take(8)
                ->get()
                ->map(fn (Visit $visit) => [
                    'id' => $visit->id,
                    'patient_name' => $visit->patient->full_name,
                    'doctor_name' => $visit->doctor?->name,
                    'status' => $visit->status,
                    'service_type' => $visit->service_type?->value,
                    'created_at' => $visit->created_at?->diffForHumans(),
                ]),
            'recent_invoices' => Invoice::with(['patient'])
                ->latest()
                ->take(8)
                ->get()
                ->map(fn (Invoice $invoice) => [
                    'id' => $invoice->id,
                    'invoice_number' => $invoice->invoice_number,
                    'patient_name' => $invoice->patient->full_name,
                    'total_amount' => $invoice->total_amount,
                    'paid_amount' => $invoice->paid_amount,
                    'status' => $invoice->status,
                    'created_at' => $invoice->created_at?->diffForHumans(),
                ]),
            'top_doctors' => User::where('role', UserRole::Doctor)
                ->withCount(['visits' => fn ($q) => $q->whereDate('created_at', today())])
                ->orderByDesc('visits_count')
                ->take(5)
                ->get()
                ->map(fn (User $doctor) => [
                    'id' => $doctor->id,
                    'name' => $doctor->name,
                    'specialty' => $doctor->specialty,
                    'visits_today' => $doctor->visits_count,
                    'consultation_fee' => $doctor->consultation_fee,
                    'share_percentage' => (float) $doctor->share_percentage,
                ]),
        ];
    }

    /**
     * Get chart data for the admin dashboard.
     *
     * @return array<string, mixed>
     */
    private function getCharts(string $period): array
    {
        $ranges = match ($period) {
            'weekly' => CarbonPeriod::create(now()->startOfWeek(), '1 day', now()->endOfWeek()),
            'monthly' => CarbonPeriod::create(now()->startOfMonth(), '1 day', now()->endOfMonth()),
            default => CarbonPeriod::create(now()->subDays(6)->startOfDay(), '1 day', now()->endOfDay()),
        };

        $labels = [];
        $patients = [];
        $visits = [];
        $revenue = [];

        foreach ($ranges as $date) {
            $labels[] = $date->format('M d');
            $patients[] = Patient::whereDate('created_at', $date)->count();
            $visits[] = Visit::whereDate('created_at', $date)->count();
            $revenue[] = (float) InvoiceItem::whereDate('created_at', $date)->sum('total_price');
        }

        return [
            'labels' => $labels,
            'patients' => $patients,
            'visits' => $visits,
            'revenue' => $revenue,
        ];
    }

    /**
     * Get medicines that are at or below reorder level.
     *
     * @return array<int, array<string, mixed>>
     */
    private function getInventoryAlerts(): array
    {
        return Medicine::whereColumn('stock_quantity', '<=', 'reorder_level')
            ->orderBy('stock_quantity')
            ->take(10)
            ->get()
            ->map(fn (Medicine $m) => [
                'id' => $m->id,
                'name' => $m->name,
                'stock_quantity' => $m->stock_quantity,
                'reorder_level' => $m->reorder_level,
                'unit' => $m->unit,
            ])
            ->toArray();
    }
}
