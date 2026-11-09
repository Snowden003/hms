<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Visit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DoctorDashboardController extends Controller
{
    /**
     * Show the doctor dashboard.
     */
    public function __invoke(Request $request): Response
    {
        $doctor = $request->user();
        $doctorId = $doctor->id;

        $todayVisits = Visit::where('doctor_id', $doctorId)
            ->whereDate('created_at', today())
            ->count();

        $weekVisits = Visit::where('doctor_id', $doctorId)
            ->whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])
            ->count();

        $monthVisits = Visit::where('doctor_id', $doctorId)
            ->whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()])
            ->count();

        $todayPatients = Visit::where('doctor_id', $doctorId)
            ->whereDate('created_at', today())
            ->distinct('patient_id')
            ->count('patient_id');

        $weekPatients = Visit::where('doctor_id', $doctorId)
            ->whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])
            ->distinct('patient_id')
            ->count('patient_id');

        $monthPatients = Visit::where('doctor_id', $doctorId)
            ->whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()])
            ->distinct('patient_id')
            ->count('patient_id');

        $visitHours = Visit::where('doctor_id', $doctorId)
            ->pluck('created_at');

        $newPatients = Visit::with('patient')
            ->where('doctor_id', $doctorId)
            ->latest()
            ->limit(3)
            ->get()
            ->map(fn ($visit) => [
                'id' => $visit->id,
                'patient_name' => $visit->patient->full_name,
                'status' => $visit->status,
                'created_at' => $visit->created_at?->toIso8601String(),
            ]);

        $completedPatients = Visit::with('patient')
            ->where('doctor_id', $doctorId)
            ->where('status', 'completed')
            ->latest('completed_at')
            ->limit(10)
            ->get()
            ->map(fn ($visit) => [
                'id' => $visit->id,
                'patient_name' => $visit->patient->full_name,
                'completed_at' => $visit->completed_at?->toIso8601String(),
            ]);

        $timeOfDay = [
            'morning' => 0,
            'afternoon' => 0,
            'evening' => 0,
        ];

        foreach ($visitHours as $createdAt) {
            $hour = (int) $createdAt->format('H');
            if ($hour >= 6 && $hour < 12) {
                $timeOfDay['morning']++;
            } elseif ($hour >= 12 && $hour < 18) {
                $timeOfDay['afternoon']++;
            } else {
                $timeOfDay['evening']++;
            }
        }

        return Inertia::render('dashboards/doctor', [
            'doctor' => $doctor->only(['name', 'specialty']),
            'visits' => [
                'today' => $todayVisits,
                'week' => $weekVisits,
                'month' => $monthVisits,
            ],
            'patients' => [
                'today' => $todayPatients,
                'week' => $weekPatients,
                'month' => $monthPatients,
            ],
            'newPatients' => $newPatients,
            'completedPatients' => $completedPatients,
            'timeOfDay' => $timeOfDay,
        ]);
    }

    /**
     * Show the patients assigned to the logged-in doctor.
     */
    public function patients(Request $request): Response
    {
        $doctor = $request->user();
        $doctorId = $doctor->id;

        $visits = Visit::with([
            'patient' => fn ($query) => $query->select([
                'id',
                'full_name',
                'phone',
                'gender',
                'national_id',
                'date_of_birth',
                'address',
            ]),
        ])
            ->where('doctor_id', $doctorId)
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('doctor/my-patients', [
            'visits' => $visits,
        ]);
    }

    /**
     * Update the doctor's profile information.
     */
    public function updateProfile(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'specialty' => ['nullable', 'string', 'max:100'],
            'phone' => ['nullable', 'string', 'max:30'],
            'license_number' => ['nullable', 'string', 'max:50'],
            'bio' => ['nullable', 'string', 'max:1000'],
            'consultation_fee' => ['nullable', 'integer', 'min:0'],
        ]);

        $request->user()->update($validated);

        return redirect()->route('dashboards.doctor')->with('success', 'Doctor profile updated successfully.');
    }
}
