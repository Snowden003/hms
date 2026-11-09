<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMedicineFamilyRequest;
use App\Models\MedicineFamily;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MedicineFamilyController extends Controller
{
    /**
     * Display a listing of medicine families.
     */
    public function index(Request $request): Response
    {
        return Inertia::render('medicine-families/index', [
            'families' => MedicineFamily::query()
                ->when($request->input('search'), function ($query, $search) {
                    $query->where('name', 'like', "%{$search}%");
                })
                ->orderBy('name')
                ->paginate(15)
                ->withQueryString(),
            'filters' => [
                'search' => $request->input('search'),
            ],
        ]);
    }

    /**
     * Show the form for creating a new medicine family.
     */
    public function create(): Response
    {
        return Inertia::render('medicine-families/create');
    }

    /**
     * Store a newly created medicine family.
     */
    public function store(StoreMedicineFamilyRequest $request): RedirectResponse
    {
        MedicineFamily::create($request->validated());

        return redirect()->route('medicine-families.index')
            ->with('status', 'Medicine family created successfully.');
    }

    /**
     * Show the form for editing the specified medicine family.
     */
    public function edit(MedicineFamily $medicineFamily): Response
    {
        return Inertia::render('medicine-families/edit', [
            'family' => $medicineFamily,
        ]);
    }

    /**
     * Update the specified medicine family.
     */
    public function update(StoreMedicineFamilyRequest $request, MedicineFamily $medicineFamily): RedirectResponse
    {
        $medicineFamily->update($request->validated());

        return redirect()->route('medicine-families.index')
            ->with('status', 'Medicine family updated successfully.');
    }

    /**
     * Remove the specified medicine family.
     */
    public function destroy(MedicineFamily $medicineFamily): RedirectResponse
    {
        $medicineFamily->delete();

        return redirect()->route('medicine-families.index')
            ->with('status', 'Medicine family deleted successfully.');
    }
}
