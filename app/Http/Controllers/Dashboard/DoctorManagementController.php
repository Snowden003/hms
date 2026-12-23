<?php

namespace App\Http\Controllers\Dashboard;

use App\Enums\DoctorShift;
use App\Enums\DoctorSpecialty;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class DoctorManagementController extends Controller
{
    /**
     * Show the doctors management page.
     */
    public function __invoke(Request $request): Response
    {
        $doctors = User::where('role', UserRole::Doctor)->orderBy('name')->get();

        $doctorStats = $doctors->map(function (User $doctor): array {
            return [
                'id' => $doctor->id,
                'name' => $doctor->name,
                'email' => $doctor->email,
                'specialty' => $doctor->specialty,
                'shift' => $doctor->shift?->value,
                'phone' => $doctor->phone,
                'license_number' => $doctor->license_number,
                'consultation_fee' => $doctor->consultation_fee,
                'share_percentage' => (float) $doctor->share_percentage,
                'visits_today' => Visit::where('doctor_id', $doctor->id)->whereDate('created_at', today())->count(),
                'visits_week' => Visit::where('doctor_id', $doctor->id)->whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])->count(),
                'visits_month' => Visit::where('doctor_id', $doctor->id)->whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()])->count(),
            ];
        })->all();

        return Inertia::render('dashboards/doctors', [
            'doctors' => $doctorStats,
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
     * Register a new doctor account with auto-generated password.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'specialty' => ['required', 'string', 'in:'.implode(',', array_column(DoctorSpecialty::cases(), 'value'))],
            'shift' => ['required', 'string', 'in:'.implode(',', array_column(DoctorShift::cases(), 'value'))],
            'phone' => ['nullable', 'string', 'max:30'],
            'consultation_fee' => ['nullable', 'integer', 'min:0'],
            'share_percentage' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'email' => ['required', 'email', 'unique:users,email'],
        ]);

        $plainPassword = Str::random(12);

        User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'specialty' => $validated['specialty'],
            'shift' => $validated['shift'],
            'phone' => $validated['phone'] ?? null,
            'consultation_fee' => $validated['consultation_fee'] ?? null,
            'share_percentage' => $validated['share_percentage'] ?? 0,
            'role' => UserRole::Doctor,
            'password' => Hash::make($plainPassword),
        ]);

        return redirect()->route('dashboards.doctors')->with([
            'doctorCreated' => true,
            'doctorEmail' => $validated['email'],
            'doctorPassword' => $plainPassword,
            'doctorName' => $validated['name'],
        ]);
    }

    /**
     * Update a doctor's profile.
     */
    public function update(Request $request, User $doctor): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'specialty' => ['required', 'string', 'in:'.implode(',', array_column(DoctorSpecialty::cases(), 'value'))],
            'shift' => ['required', 'string', 'in:'.implode(',', array_column(DoctorShift::cases(), 'value'))],
            'phone' => ['nullable', 'string', 'max:30'],
            'consultation_fee' => ['nullable', 'integer', 'min:0'],
            'share_percentage' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'email' => ['required', 'email', 'unique:users,email,'.$doctor->id],
        ]);

        $validated['share_percentage'] ??= 0;

        $doctor->update($validated);

        return redirect()->route('dashboards.doctors')->with('success', 'Doctor updated successfully.');
    }

    /**
     * Delete a doctor account.
     */
    public function destroy(User $doctor): RedirectResponse
    {
        $doctor->delete();

        return redirect()->route('dashboards.doctors')->with('success', 'Doctor deleted successfully.');
    }
}
