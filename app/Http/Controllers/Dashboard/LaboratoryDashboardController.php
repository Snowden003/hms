<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\LabTest;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LaboratoryDashboardController extends Controller
{
    /**
     * Show the laboratory dashboard.
     */
    public function __invoke(Request $request): Response
    {
        return Inertia::render('dashboards/laboratory', [
            'stats' => [
                'pending_tests' => LabTest::where('status', 'pending')->count(),
                'in_progress' => LabTest::where('status', 'in-progress')->count(),
                'completed_today' => LabTest::where('status', 'completed')
                    ->whereDate('completed_at', today())
                    ->count(),
                'reports_issued' => LabTest::whereNotNull('completed_at')
                    ->whereDate('completed_at', today())
                    ->count(),
            ],
            'labOrders' => LabTest::with(['visit.patient', 'doctor', 'result'])
                ->whereIn('status', ['pending', 'in-progress'])
                ->latest()
                ->take(10)
                ->get(),
            'completedToday' => LabTest::with(['visit.patient', 'result.technician'])
                ->where('status', 'completed')
                ->whereDate('completed_at', today())
                ->latest()
                ->take(5)
                ->get(),
        ]);
    }
}
