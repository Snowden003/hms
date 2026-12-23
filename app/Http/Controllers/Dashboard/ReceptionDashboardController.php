<?php

namespace App\Http\Controllers\Dashboard;

use App\Enums\DoctorShift;
use App\Enums\DoctorSpecialty;
use App\Enums\ExpenseCategory;
use App\Enums\InvoiceItemType;
use App\Enums\UserRole;
use App\Enums\VisitType;
use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\LabTest;
use App\Models\Medicine;
use App\Models\Patient;
use App\Models\Prescription;
use App\Models\PrescriptionItem;
use App\Models\User;
use App\Models\Visit;
use App\Notifications\NewLabOrderNotification;
use App\Notifications\NewVisitNotification;
use Carbon\Carbon;
use Carbon\CarbonInterface;
use Carbon\CarbonPeriod;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class ReceptionDashboardController extends Controller
{
    /**
     * Show the "How to Use" guide for reception staff.
     */
    public function howToUse(Request $request): Response
    {
        return Inertia::render('dashboards/reception/how-to-use');
    }

    /**
     * Show the reception dashboard.
     */
    public function __invoke(Request $request): Response
    {
        $period = $this->resolvePeriod($request->query('period'));
        [$start, $end] = $this->getPeriodRange($period);

        return Inertia::render('dashboards/reception', [
            'period' => $period,
            'stats' => $this->getStats($start, $end),
            'patientCounts' => $this->getPatientCounts(),
            'revenue' => $this->getRevenue($start, $end),
            'revenueBreakdown' => $this->getRevenueBreakdown($start, $end),
            'topDoctor' => $this->getTopDoctor($start, $end),
            'topMedicine' => $this->getTopMedicine($start, $end),
            'charts' => $this->getCharts($period),
            'pendingPayments' => Invoice::with(['patient', 'visit'])
                ->where('status', '!=', 'paid')
                ->latest()
                ->take(10)
                ->get(),
            'pendingPrescriptionPayments' => Invoice::with(['patient', 'items'])
                ->whereIn('id', Prescription::query()->whereNotNull('invoice_id')->pluck('invoice_id'))
                ->where('status', '!=', 'paid')
                ->latest()
                ->take(10)
                ->get(),
            'pendingLabPayments' => LabTest::with(['visit.patient', 'invoice'])
                ->whereNotNull('invoice_id')
                ->whereHas('invoice', function ($query) {
                    $query->where('status', '!=', 'paid');
                })
                ->latest()
                ->take(10)
                ->get(),
            'recentPayments' => Invoice::with(['patient', 'visit', 'checkedBy'])
                ->latest()
                ->take(10)
                ->get(),
            'unpaidPaymentsCount' => Invoice::where('status', '!=', 'paid')->count(),
            'expenseCategories' => array_map(
                fn (ExpenseCategory $category) => ['value' => $category->value, 'label' => $category->label()],
                ExpenseCategory::cases()
            ),
            'activeQueue' => $this->getActiveQueue(),
            'totalUnpaidAmount' => (float) Invoice::where('status', '!=', 'paid')->sum(DB::raw('total_amount - paid_amount')),
            'availablePatients' => Patient::orderBy('full_name')->take(60)->get(['id', 'full_name', 'phone', 'national_id']),
            'activeDoctorsCount' => Visit::whereNotNull('doctor_id')
                ->whereDate('created_at', today())
                ->distinct('doctor_id')
                ->count('doctor_id'),
            'doctors' => $this->getDoctorStats(),
            'specialties' => array_map(
                fn (DoctorSpecialty $s) => ['value' => $s->value, 'label' => $s->label()],
                DoctorSpecialty::cases()
            ),
            'shifts' => array_map(
                fn (DoctorShift $s) => ['value' => $s->value, 'label' => $s->label()],
                DoctorShift::cases()
            ),
            'newDoctorCredentials' => session()->only(['doctorCreated', 'doctorEmail', 'doctorPassword', 'doctorName']),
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
     * Get the core reception stats for the selected period.
     *
     * @return array<string, int>
     */
    private function getStats(CarbonInterface $start, CarbonInterface $end): array
    {
        return [
            'total_check_ins' => Visit::whereBetween('checked_in_at', [$start, $end])->count(),
            'waiting_patients' => Visit::where('status', 'waiting')->count(),
            'in_progress_patients' => Visit::where('status', 'in-progress')->count(),
            'emergency_today' => Visit::whereDate('created_at', today())
                ->where('service_type', VisitType::Emergency)
                ->count(),
            'new_registrations' => Patient::whereBetween('created_at', [$start, $end])->count(),
        ];
    }

    /**
     * Get patient registration counts for today, this week, and this month.
     *
     * @return array{today: int, week: int, month: int}
     */
    private function getPatientCounts(): array
    {
        return [
            'today' => Patient::whereDate('created_at', today())->count(),
            'week' => Patient::whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])->count(),
            'month' => Patient::whereMonth('created_at', now()->month)->whereYear('created_at', now()->year)->count(),
        ];
    }

    /**
     * Get revenue total for the selected period.
     */
    private function getRevenue(CarbonInterface $start, CarbonInterface $end): float
    {
        return (float) InvoiceItem::whereBetween('created_at', [$start, $end])->sum('total_price');
    }

    /**
     * Get revenue breakdown by category for the selected period.
     *
     * @return array{visits: float, pharmacy: float, lab: float}
     */
    private function getRevenueBreakdown(CarbonInterface $start, CarbonInterface $end): array
    {
        $totals = InvoiceItem::query()
            ->select('type', DB::raw('SUM(total_price) as total'))
            ->whereBetween('created_at', [$start, $end])
            ->groupBy('type')
            ->pluck('total', 'type');

        return [
            'visits' => (float) ($totals[InvoiceItemType::Visit->value] ?? 0),
            'pharmacy' => (float) ($totals[InvoiceItemType::Pharmacy->value] ?? 0),
            'lab' => (float) ($totals[InvoiceItemType::Lab->value] ?? 0),
        ];
    }

    /**
     * Get the doctor with the most visits for the selected period.
     *
     * @return array{name: string, visits: int}|null
     */
    private function getTopDoctor(CarbonInterface $start, CarbonInterface $end): ?array
    {
        /** @var int|null $doctorId */
        $doctorId = Visit::query()
            ->whereNotNull('doctor_id')
            ->whereBetween('created_at', [$start, $end])
            ->groupBy('doctor_id')
            ->orderByRaw('COUNT(*) DESC')
            ->value('doctor_id');

        if ($doctorId === null) {
            return null;
        }

        $doctor = User::find($doctorId);

        if ($doctor === null) {
            return null;
        }

        return [
            'name' => $doctor->name,
            'visits' => Visit::query()
                ->where('doctor_id', $doctorId)
                ->whereBetween('created_at', [$start, $end])
                ->count(),
        ];
    }

    /**
     * Get the most prescribed medicine for the selected period.
     *
     * @return array{name: string, quantity: float}|null
     */
    private function getTopMedicine(CarbonInterface $start, CarbonInterface $end): ?array
    {
        /** @var int|null $medicineId */
        $medicineId = PrescriptionItem::query()
            ->whereBetween('created_at', [$start, $end])
            ->groupBy('medicine_id')
            ->orderByRaw('SUM(quantity) DESC')
            ->value('medicine_id');

        if ($medicineId === null) {
            return null;
        }

        $medicine = Medicine::find($medicineId);

        if ($medicine === null) {
            return null;
        }

        return [
            'name' => $medicine->name,
            'quantity' => (float) PrescriptionItem::query()
                ->where('medicine_id', $medicineId)
                ->whereBetween('created_at', [$start, $end])
                ->sum('quantity'),
        ];
    }

    /**
     * Get time-series chart data for the selected period.
     *
     * @return array{labels: string[], patients: int[], visits: int[], revenue: float[]}
     */
    private function getCharts(string $period): array
    {
        $now = now();

        [$interval, $format, $count] = match ($period) {
            'weekly' => ['1 week', 'Y-m-d', 12],
            'monthly' => ['1 month', 'Y-m', 12],
            default => ['1 day', 'Y-m-d', 30],
        };

        $windowStart = match ($period) {
            'weekly' => $now->copy()->subWeeks($count)->startOfWeek(),
            'monthly' => $now->copy()->subMonths($count)->startOfMonth(),
            default => $now->copy()->subDays($count)->startOfDay(),
        };

        $periodRange = CarbonPeriod::create(
            $windowStart,
            $interval,
            $now->copy()->endOfDay()
        );

        // Build buckets depending on the requested granularity.
        $buckets = [];
        foreach ($periodRange as $date) {
            $key = match ($period) {
                'weekly' => $date->copy()->startOfWeek()->format($format),
                'monthly' => $date->copy()->startOfMonth()->format($format),
                default => $date->format($format),
            };

            $buckets[$key] = ['patients' => 0, 'visits' => 0, 'revenue' => 0.0];
        }

        $windowEnd = $now->copy()->endOfDay();

        // Aggregate patient registrations.
        Patient::query()
            ->select('created_at')
            ->whereBetween('created_at', [$windowStart, $windowEnd])
            ->chunk(500, function ($patients) use (&$buckets, $period): void {
                foreach ($patients as $patient) {
                    $key = $this->dateKey($patient->created_at, $period);
                    if (isset($buckets[$key])) {
                        $buckets[$key]['patients']++;
                    }
                }
            });

        // Aggregate visits by check-in time to match the total_check_ins stat.
        Visit::query()
            ->select('checked_in_at')
            ->whereNotNull('checked_in_at')
            ->whereBetween('checked_in_at', [$windowStart, $windowEnd])
            ->chunk(500, function ($visits) use (&$buckets, $period): void {
                foreach ($visits as $visit) {
                    $key = $this->dateKey($visit->checked_in_at, $period);
                    if (isset($buckets[$key])) {
                        $buckets[$key]['visits']++;
                    }
                }
            });

        // Aggregate revenue.
        InvoiceItem::query()
            ->select('created_at', 'total_price')
            ->whereBetween('created_at', [$windowStart, $windowEnd])
            ->chunk(500, function ($items) use (&$buckets, $period): void {
                foreach ($items as $item) {
                    $key = $this->dateKey($item->created_at, $period);
                    if (isset($buckets[$key])) {
                        $buckets[$key]['revenue'] += (float) $item->total_price;
                    }
                }
            });

        // Normalize labels.
        $labels = array_keys($buckets);

        $labelFormatter = match ($period) {
            'weekly' => fn (string $key): string => Carbon::createFromFormat('Y-m-d', $key)->format('M d'),
            'monthly' => fn (string $key): string => Carbon::createFromFormat('Y-m', $key)->format('M Y'),
            default => fn (string $key): string => Carbon::createFromFormat('Y-m-d', $key)->format('M d'),
        };

        return [
            'labels' => array_map($labelFormatter, $labels),
            'patients' => array_map(fn (array $b): int => $b['patients'], $buckets),
            'visits' => array_map(fn (array $b): int => $b['visits'], $buckets),
            'revenue' => array_map(fn (array $b): float => $b['revenue'], $buckets),
        ];
    }

    /**
     * Generate a bucket key for a date based on the requested period.
     */
    private function dateKey(CarbonInterface $date, string $period): string
    {
        return match ($period) {
            'weekly' => $date->copy()->startOfWeek()->format('Y-m-d'),
            'monthly' => $date->copy()->startOfMonth()->format('Y-m'),
            default => $date->format('Y-m-d'),
        };
    }

    /**
     * Get all doctors with their visit statistics.
     *
     * @return array<int, array<string, mixed>>
     */
    private function getDoctorStats(): array
    {
        $doctors = User::where('role', UserRole::Doctor)->orderBy('name')->get();

        return $doctors->map(function (User $doctor): array {
            $todayVisits = Visit::where('doctor_id', $doctor->id)
                ->whereDate('created_at', today())
                ->count();

            $weekVisits = Visit::where('doctor_id', $doctor->id)
                ->whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])
                ->count();

            $monthVisits = Visit::where('doctor_id', $doctor->id)
                ->whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()])
                ->count();

            $waitingCount = Visit::where('doctor_id', $doctor->id)
                ->where('status', 'waiting')
                ->count();

            $inProgressCount = Visit::where('doctor_id', $doctor->id)
                ->where('status', 'in-progress')
                ->count();

            $status = $inProgressCount > 0 ? 'busy' : ($waitingCount > 0 ? 'waiting' : 'available');

            return [
                'id' => $doctor->id,
                'name' => $doctor->name,
                'specialty' => $doctor->specialty,
                'phone' => $doctor->phone,
                'license_number' => $doctor->license_number,
                'consultation_fee' => $doctor->consultation_fee,
                'share_percentage' => (float) $doctor->share_percentage,
                'shift' => $doctor->shift?->value,
                'visits_today' => $todayVisits,
                'visits_week' => $weekVisits,
                'visits_month' => $monthVisits,
                'waiting_count' => $waitingCount,
                'in_progress_count' => $inProgressCount,
                'status' => $status,
            ];
        })->all();
    }

    /**
     * Get real-time active triage queue for reception.
     *
     * @return array<int, array<string, mixed>>
     */
    private function getActiveQueue(): array
    {
        return Visit::with(['patient', 'doctor'])
            ->whereIn('status', ['waiting', 'in-progress'])
            ->orWhere(function ($query) {
                $query->whereDate('created_at', today())
                    ->where('status', 'completed');
            })
            ->orderByRaw("CASE 
                WHEN service_type = 'emergency' AND status = 'waiting' THEN 1
                WHEN status = 'waiting' THEN 2
                WHEN status = 'in-progress' THEN 3
                ELSE 4 END")
            ->latest('created_at')
            ->take(30)
            ->get()
            ->map(function (Visit $visit): array {
                $checkedInTime = $visit->checked_in_at ?? $visit->created_at;

                return [
                    'id' => $visit->id,
                    'patient_id' => $visit->patient_id,
                    'patient_name' => $visit->patient?->full_name ?? 'Unknown',
                    'patient_phone' => $visit->patient?->phone,
                    'patient_gender' => $visit->patient?->gender,
                    'doctor_id' => $visit->doctor_id,
                    'doctor_name' => $visit->doctor?->name,
                    'doctor_specialty' => $visit->doctor?->specialty,
                    'service_type' => $visit->service_type?->value ?? 'doctor_visit',
                    'service_label' => $visit->service_type?->label() ?? 'Doctor Visit',
                    'status' => $visit->status,
                    'complaint' => $visit->complaint,
                    'checked_in_at_diff' => $checkedInTime->diffForHumans(),
                    'checked_in_time' => $checkedInTime->format('H:i'),
                ];
            })
            ->all();
    }

    /**
     * Check in an existing patient to the triage queue.
     */
    public function quickCheckIn(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'patient_id' => ['required', 'integer', 'exists:patients,id'],
            'doctor_id' => ['nullable', 'integer', 'exists:users,id'],
            'service_type' => ['required', 'string', 'in:doctor_visit,emergency,laboratory'],
            'complaint' => ['nullable', 'string', 'max:500'],
        ]);

        $validated['checked_in_at'] = now();
        $validated['status'] = 'waiting';

        $visit = Visit::create($validated);
        $visit->load('patient');

        if ($validated['service_type'] === 'laboratory') {
            $labTest = LabTest::create([
                'visit_id' => $visit->id,
                'doctor_id' => $validated['doctor_id'] ?? null,
                'name' => 'Laboratory Request',
                'notes' => $validated['complaint'] ?? null,
                'priority' => 'normal',
                'status' => 'pending',
            ]);

            User::whereIn('role', [UserRole::LabTechnician, UserRole::Admin])->get()->each(function (User $user) use ($labTest): void {
                $user->notify(new NewLabOrderNotification($labTest));
            });
        } elseif (! empty($validated['doctor_id'])) {
            $doctor = User::find($validated['doctor_id']);
            if ($doctor !== null) {
                $doctor->notify(new NewVisitNotification($visit));
            }
            User::where('role', UserRole::Admin)->get()->each(function (User $user) use ($visit): void {
                $user->notify(new NewVisitNotification($visit));
            });
        } else {
            foreach (User::whereIn('role', [UserRole::Doctor, UserRole::Admin])->get() as $doctor) {
                $doctor->notify(new NewVisitNotification($visit));
            }
        }

        return redirect()->route('dashboards.reception')->with('toast', [
            'type' => 'success',
            'message' => 'Patient successfully checked into queue.',
        ]);
    }

    /**
     * Update visit queue status from reception.
     */
    public function updateQueueStatus(Request $request, Visit $visit): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:waiting,in-progress,completed,cancelled'],
        ]);

        $updates = ['status' => $validated['status']];
        if ($validated['status'] === 'completed' && ! $visit->completed_at) {
            $updates['completed_at'] = now();
        }

        $visit->update($updates);

        return redirect()->route('dashboards.reception')->with('toast', [
            'type' => 'success',
            'message' => 'Patient queue status updated.',
        ]);
    }

    /**
     * Register a new doctor account.
     */
    public function storeDoctor(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'specialty' => ['required', 'string', 'in:'.implode(',', array_column(DoctorSpecialty::cases(), 'value'))],
            'shift' => ['required', 'string', 'in:'.implode(',', array_column(DoctorShift::cases(), 'value'))],
            'phone' => ['nullable', 'string', 'max:30'],
            'license_number' => ['nullable', 'string', 'max:50'],
            'consultation_fee' => ['nullable', 'integer', 'min:0'],
            'share_percentage' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'email' => ['required', 'email', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
        ]);

        User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'specialty' => $validated['specialty'],
            'shift' => $validated['shift'],
            'phone' => $validated['phone'] ?? null,
            'license_number' => $validated['license_number'] ?? null,
            'consultation_fee' => $validated['consultation_fee'] ?? null,
            'share_percentage' => $validated['share_percentage'] ?? 0,
            'role' => UserRole::Doctor,
            'password' => Hash::make($validated['password']),
        ]);

        return redirect()->route('dashboards.reception')->with([
            'doctorCreated' => true,
            'doctorEmail' => $validated['email'],
            'doctorPassword' => $validated['password'],
            'doctorName' => $validated['name'],
        ]);
    }
}
