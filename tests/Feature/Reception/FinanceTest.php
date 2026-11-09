<?php

namespace Tests\Feature\Reception;

use App\Enums\ExpenseCategory;
use App\Models\Expense;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\MedicinePurchase;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class FinanceTest extends TestCase
{
    use RefreshDatabase;

    public function test_receptionist_can_view_finance_page(): void
    {
        $receptionist = User::factory()->receptionist()->create();

        $this->actingAs($receptionist)
            ->get(route('finance.index'))
            ->assertOk()
            ->assertInertia(
                fn (Assert $page) => $page
                    ->component('finance/index')
                    ->has('finance')
                    ->where('finance.totalRevenue', 0)
                    ->where('finance.netProfit', 0)
                    ->has('recentExpenses')
                    ->has('expenseCategories')
            );
    }

    public function test_finance_page_calculates_revenue_and_expenses(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $invoice = Invoice::factory()->create();
        InvoiceItem::factory()->create([
            'invoice_id' => $invoice->id,
            'total_price' => 1000,
        ]);
        MedicinePurchase::factory()->create([
            'total_price' => 300,
            'purchased_at' => now(),
        ]);
        Expense::factory()->create([
            'amount' => 200,
            'category' => ExpenseCategory::Rent,
            'spent_at' => now(),
        ]);

        $this->actingAs($receptionist)
            ->get(route('finance.index'))
            ->assertInertia(
                fn (Assert $page) => $page
                    ->where('finance.totalRevenue', 1000)
                    ->where('finance.pharmacyPurchases', 300)
                    ->where('finance.operatingExpenses', 200)
                    ->where('finance.totalExpenses', 500)
                    ->where('finance.grossProfit', 700)
                    ->where('finance.netProfit', 500)
            );
    }

    public function test_receptionist_can_store_an_expense(): void
    {
        $receptionist = User::factory()->receptionist()->create();

        $this->actingAs($receptionist)
            ->post(route('expenses.store'), [
                'title' => 'Office Rent',
                'category' => ExpenseCategory::Rent->value,
                'amount' => 5000,
                'description' => 'Monthly rent',
                'spent_at' => now()->toDateString(),
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('expenses', [
            'user_id' => $receptionist->id,
            'title' => 'Office Rent',
            'category' => ExpenseCategory::Rent->value,
            'amount' => 5000,
        ]);
    }

    public function test_receptionist_can_delete_an_expense(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $expense = Expense::factory()->create();

        $this->actingAs($receptionist)
            ->delete(route('expenses.destroy', $expense))
            ->assertRedirect();

        $this->assertDatabaseMissing('expenses', ['id' => $expense->id]);
    }

    public function test_non_receptionist_cannot_access_finance_page(): void
    {
        $doctor = User::factory()->doctor()->create();

        $this->actingAs($doctor)
            ->get(route('finance.index'))
            ->assertRedirect(route('dashboards.doctor'));
    }

    public function test_non_receptionist_cannot_store_expenses(): void
    {
        $doctor = User::factory()->doctor()->create();

        $this->actingAs($doctor)
            ->post(route('expenses.store'), [
                'title' => 'Office Rent',
                'category' => ExpenseCategory::Rent->value,
                'amount' => 5000,
                'spent_at' => now()->toDateString(),
            ])
            ->assertRedirect(route('dashboards.doctor'));
    }

    public function test_expense_validation_requires_title_category_amount_and_date(): void
    {
        $receptionist = User::factory()->receptionist()->create();

        $this->actingAs($receptionist)
            ->post(route('expenses.store'), [])
            ->assertSessionHasErrors(['title', 'category', 'amount', 'spent_at']);
    }

    public function test_receptionist_can_download_finance_report_pdf(): void
    {
        Storage::fake('public');

        $receptionist = User::factory()->receptionist()->create();
        $invoice = Invoice::factory()->create();
        InvoiceItem::factory()->create([
            'invoice_id' => $invoice->id,
            'total_price' => 2000,
        ]);
        Expense::factory()->create([
            'amount' => 500,
            'category' => ExpenseCategory::Supplies,
            'spent_at' => now(),
        ]);

        $this->actingAs($receptionist)
            ->get(route('finance.pdf', ['period' => 'daily']))
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');
    }

    public function test_finance_pdf_respects_selected_period(): void
    {
        Storage::fake('public');

        $receptionist = User::factory()->receptionist()->create();
        $invoice = Invoice::factory()->create();
        InvoiceItem::factory()->create([
            'invoice_id' => $invoice->id,
            'total_price' => 1500,
        ]);

        $response = $this->actingAs($receptionist)
            ->get(route('finance.pdf', ['period' => 'monthly']))
            ->assertOk();

        $this->assertStringContainsString(
            'finance-report-monthly',
            $response->headers->get('content-disposition') ?? ''
        );
    }

    public function test_non_receptionist_cannot_download_finance_pdf(): void
    {
        $doctor = User::factory()->doctor()->create();

        $this->actingAs($doctor)
            ->get(route('finance.pdf'))
            ->assertRedirect(route('dashboards.doctor'));
    }
}
