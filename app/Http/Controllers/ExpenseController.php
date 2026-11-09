<?php

namespace App\Http\Controllers;

use App\Enums\ExpenseCategory;
use App\Http\Requests\StoreExpenseRequest;
use App\Models\Expense;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ExpenseController extends Controller
{
    /**
     * Display a listing of expenses.
     */
    public function index(Request $request): Response
    {
        return Inertia::render('expenses/index', [
            'expenses' => Expense::query()
                ->with('user:id,name')
                ->when($request->input('search'), function ($query, $search) {
                    $query->where(function ($q) use ($search) {
                        $q->where('title', 'like', "%{$search}%")
                            ->orWhere('description', 'like', "%{$search}%");
                    });
                })
                ->when($request->input('category'), function ($query, $category) {
                    $query->where('category', $category);
                })
                ->latest('spent_at')
                ->paginate(15)
                ->withQueryString(),
            'filters' => $request->only(['search', 'category']),
            'categories' => array_map(
                fn (ExpenseCategory $category) => ['value' => $category->value, 'label' => $category->label()],
                ExpenseCategory::cases()
            ),
        ]);
    }

    /**
     * Store a newly created expense.
     */
    public function store(StoreExpenseRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        Expense::create([
            'user_id' => $request->user()->id,
            'title' => $validated['title'],
            'category' => $validated['category'],
            'amount' => $validated['amount'],
            'description' => $validated['description'] ?? null,
            'spent_at' => $validated['spent_at'],
        ]);

        return redirect()->back()
            ->with('status', 'Expense recorded successfully.');
    }

    /**
     * Remove the specified expense.
     */
    public function destroy(Expense $expense): RedirectResponse
    {
        $expense->delete();

        return redirect()->back()
            ->with('status', 'Expense deleted successfully.');
    }
}
