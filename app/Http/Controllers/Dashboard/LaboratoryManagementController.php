<?php

namespace App\Http\Controllers\Dashboard;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\LabResult;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class LaboratoryManagementController extends Controller
{
    public function __invoke(): Response
    {
        $technicians = User::query()
            ->where('role', UserRole::LabTechnician)
            ->orderBy('name')
            ->get()
            ->map(fn (User $technician): array => [
                'id' => $technician->id,
                'name' => $technician->name,
                'last_name' => $technician->last_name,
                'full_name' => trim($technician->name . ' ' . $technician->last_name),
                'username' => $technician->username,
                'email' => $technician->email,
                'phone' => $technician->phone,
                'results_today' => $this->countResults($technician, today()->startOfDay(), today()->endOfDay()),
                'results_week' => $this->countResults($technician, now()->startOfWeek(), now()->endOfWeek()),
                'results_month' => $this->countResults($technician, now()->startOfMonth(), now()->endOfMonth()),
            ]);

        return Inertia::render('dashboards/laboratory-management', [
            'technicians' => $technicians,
            'nextUserId' => (int) User::max('id') + 1,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'username' => ['required', 'string', 'max:50', 'unique:users,username'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['required', 'email', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
        ]);

        User::create([
            ...$validated,
            'phone' => $validated['phone'] ?? null,
            'role' => UserRole::LabTechnician,
            'password' => Hash::make($validated['password']),
        ]);

        return redirect()->route('dashboards.laboratory-management')
            ->with('success', 'Laboratory account created successfully.');
    }

    public function update(Request $request, User $technician): RedirectResponse
    {
        abort_unless($technician->role === UserRole::LabTechnician, 404);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'username' => ['required', 'string', 'max:50', 'unique:users,username,' . $technician->id],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['required', 'email', 'unique:users,email,' . $technician->id],
            'password' => ['nullable', 'string', 'min:8'],
        ]);

        if (! empty($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }

        $technician->update($validated);

        return redirect()->route('dashboards.laboratory-management')
            ->with('success', 'Laboratory account updated successfully.');
    }

    public function destroy(User $technician): RedirectResponse
    {
        abort_unless($technician->role === UserRole::LabTechnician, 404);

        $technician->delete();

        return redirect()->route('dashboards.laboratory-management')
            ->with('success', 'Laboratory account deleted successfully.');
    }

    private function countResults(User $technician, \DateTimeInterface $start, \DateTimeInterface $end): int
    {
        return LabResult::query()
            ->where('technician_id', $technician->id)
            ->whereBetween('reported_at', [$start, $end])
            ->count();
    }
}
