<?php

namespace App\Http\Controllers\Dashboard;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Prescription;
use App\Models\PrescriptionItem;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class PharmacyManagementController extends Controller
{
    /**
     * Show the pharmacy management page.
     */
    public function __invoke(Request $request): Response
    {
        $pharmacists = User::where('role', UserRole::Pharmacist)->orderBy('name')->get();

        $pharmacistStats = $pharmacists->map(function (User $pharmacist): array {
            return [
                'id' => $pharmacist->id,
                'name' => $pharmacist->name,
                'last_name' => $pharmacist->last_name,
                'full_name' => trim($pharmacist->name . ' ' . $pharmacist->last_name),
                'email' => $pharmacist->email,
                'username' => $pharmacist->username,
                'phone' => $pharmacist->phone,
                'prescriptions_today' => $this->countDispensedPrescriptions($pharmacist, today()->startOfDay(), today()->endOfDay()),
                'prescriptions_week' => $this->countDispensedPrescriptions($pharmacist, now()->startOfWeek(), now()->endOfWeek()),
                'prescriptions_month' => $this->countDispensedPrescriptions($pharmacist, now()->startOfMonth(), now()->endOfMonth()),
                'sales_today' => $this->sumDispensedSales($pharmacist, today()->startOfDay(), today()->endOfDay()),
                'sales_week' => $this->sumDispensedSales($pharmacist, now()->startOfWeek(), now()->endOfWeek()),
                'sales_month' => $this->sumDispensedSales($pharmacist, now()->startOfMonth(), now()->endOfMonth()),
            ];
        })->all();

        return Inertia::render('dashboards/pharmacy-management', [
            'pharmacists' => $pharmacistStats,
            'nextUserId' => User::max('id') + 1,
        ]);
    }

    /**
     * Count prescriptions dispensed by the pharmacist in a date range.
     */
    private function countDispensedPrescriptions(User $pharmacist, \DateTimeInterface $start, \DateTimeInterface $end): int
    {
        return Prescription::where('dispensed_by', $pharmacist->id)
            ->whereBetween('dispensed_at', [$start, $end])
            ->count();
    }

    /**
     * Sum the estimated sales value for prescriptions dispensed by the pharmacist.
     */
    private function sumDispensedSales(User $pharmacist, \DateTimeInterface $start, \DateTimeInterface $end): float
    {
        return (float) PrescriptionItem::query()
            ->join('prescriptions', 'prescriptions.id', '=', 'prescription_items.prescription_id')
            ->join('medicines', 'medicines.id', '=', 'prescription_items.medicine_id')
            ->where('prescriptions.dispensed_by', $pharmacist->id)
            ->whereBetween('prescriptions.dispensed_at', [$start, $end])
            ->sum(DB::raw('prescription_items.quantity * medicines.unit_price'));
    }

    /**
     * Register a new pharmacist account.
     */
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
            'name' => $validated['name'],
            'last_name' => $validated['last_name'],
            'username' => $validated['username'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'role' => UserRole::Pharmacist,
            'password' => Hash::make($validated['password']),
        ]);

        return redirect()->route('dashboards.pharmacy-management')->with('success', 'Pharmacist created successfully.');
    }

    /**
     * Update a pharmacist's profile.
     */
    public function update(Request $request, User $pharmacist): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'username' => ['required', 'string', 'max:50', 'unique:users,username,' . $pharmacist->id],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['required', 'email', 'unique:users,email,' . $pharmacist->id],
            'password' => ['nullable', 'string', 'min:8'],
        ]);

        if (! empty($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }

        $pharmacist->update($validated);

        return redirect()->route('dashboards.pharmacy-management')->with('success', 'Pharmacist updated successfully.');
    }

    /**
     * Delete a pharmacist account.
     */
    public function destroy(User $pharmacist): RedirectResponse
    {
        $pharmacist->delete();

        return redirect()->route('dashboards.pharmacy-management')->with('success', 'Pharmacist deleted successfully.');
    }
}
