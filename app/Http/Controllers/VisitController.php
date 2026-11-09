<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Http\Requests\StoreVisitRequest;
use App\Http\Requests\UpdateVisitRequest;
use App\Models\Medicine;
use App\Models\Patient;
use App\Models\User;
use App\Models\Visit;
use App\Notifications\NewVisitNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class VisitController extends Controller
{
    /**
     * Display a listing of visits.
     */
    public function index(Request $request): Response
    {
        return Inertia::render('visits/index', [
            'visits' => Visit::with(['patient', 'doctor'])
                ->when($request->input('search'), function ($query, $search) {
                    $query->whereHas('patient', function ($q) use ($search) {
                        $q->where('full_name', 'like', "%{$search}%");
                    });
                })
                ->when($request->input('status'), function ($query, $status) {
                    $query->where('status', $status);
                })
                ->latest()
                ->paginate(15)
                ->withQueryString(),
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    /**
     * Show the form for creating a new visit.
     */
    public function create(Request $request): Response
    {
        return Inertia::render('visits/create', [
            'patients' => Patient::orderBy('full_name')->get(['id', 'full_name']),
            'doctors' => User::where('role', UserRole::Doctor)->orderBy('name')->get(['id', 'name']),
            'preselectedPatientId' => $request->input('patient_id'),
        ]);
    }

    /**
     * Store a newly created visit.
     */
    public function store(StoreVisitRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $validated['checked_in_at'] = now();

        $visit = Visit::create($validated);
        $visit->load('patient');

        if (! empty($validated['doctor_id'])) {
            /** @var User|null $doctor */
            $doctor = User::find($validated['doctor_id']);

            if ($doctor !== null) {
                $doctor->notify(new NewVisitNotification($visit));
            }

            User::where('role', UserRole::Admin)->get()->each(function (User $user) use ($visit): void {
                $user->notify(new NewVisitNotification($visit));
            });
        } else {
            foreach (User::whereIn('role', [UserRole::Doctor, UserRole::Admin])->get() as $user) {
                $user->notify(new NewVisitNotification($visit));
            }
        }

        return redirect()->route('visits.index')
            ->with('status', "Visit created for patient #{$visit->patient_id}.");
    }

    /**
     * Display the specified visit.
     */
    public function show(Visit $visit): Response
    {
        return Inertia::render('visits/show', [
            'visit' => $visit->load([
                'patient',
                'doctor',
                'prescriptions.doctor',
                'prescriptions.items.medicine',
                'labTests.result.technician',
                'invoice.items',
            ]),
            'medicines' => Medicine::where('stock_quantity', '>', 0)->orderBy('name')->get(),
        ]);
    }

    /**
     * Show the form for editing the specified visit.
     */
    public function edit(Visit $visit): Response
    {
        return Inertia::render('visits/edit', [
            'visit' => $visit->load('patient'),
            'patients' => Patient::orderBy('full_name')->get(['id', 'full_name']),
            'doctors' => User::where('role', UserRole::Doctor)->orderBy('name')->get(['id', 'name']),
        ]);
    }

    /**
     * Update the specified visit.
     */
    public function update(UpdateVisitRequest $request, Visit $visit): RedirectResponse
    {
        $validated = $request->validated();

        if (isset($validated['status']) && $validated['status'] === 'completed' && $visit->status !== 'completed') {
            $validated['completed_at'] = now();
        }

        $visit->update($validated);

        return redirect()->route('visits.show', $visit)
            ->with('status', 'Visit updated successfully.');
    }

    /**
     * Remove the specified visit.
     */
    public function destroy(Visit $visit): RedirectResponse
    {
        $visit->delete();

        return redirect()->route('visits.index')
            ->with('status', 'Visit deleted successfully.');
    }
}
