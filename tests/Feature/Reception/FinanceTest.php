<?php

namespace Tests\Feature\Reception;

use App\Enums\ExpenseCategory;
use App\Enums\InvoiceItemType;
use App\Models\Expense;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Medicine;
use App\Models\MedicinePurchase;
use App\Models\OverTheCounterSale;
use App\Models\OverTheCounterSaleItem;
use App\Models\Patient;
use App\Models\User;
use App\Models\Visit;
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

    public function test_finance_page_breaks_down_medicine_sales_consultations_and_doctor_shares(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create([
            'name' => 'Dr. Finance Share',
            'share_percentage' => 40,
        ]);
        $patient = Patient::factory()->create();
        $medicine = Medicine::factory()->create(['name' => 'Paracetamol']);

        $visit = Visit::factory()->create([
            'patient_id' => $patient->id,
            'doctor_id' => $doctor->id,
        ]);

        $consultationInvoice = Invoice::factory()->create([
            'patient_id' => $patient->id,
            'visit_id' => $visit->id,
            'total_amount' => 1000,
            'status' => 'paid',
            'paid_at' => now(),
        ]);
        InvoiceItem::factory()->create([
            'invoice_id' => $consultationInvoice->id,
            'type' => InvoiceItemType::Visit->value,
            'description' => 'Doctor Consultation',
            'quantity' => 1,
            'unit_price' => 1000,
            'total_price' => 1000,
        ]);

        $pharmacyInvoice = Invoice::factory()->create([
            'patient_id' => $patient->id,
            'visit_id' => $visit->id,
            'total_amount' => 500,
            'status' => 'paid',
            'paid_at' => now(),
        ]);
        InvoiceItem::factory()->create([
            'invoice_id' => $pharmacyInvoice->id,
            'type' => InvoiceItemType::Pharmacy->value,
            'description' => 'Paracetamol',
            'quantity' => 10,
            'unit_price' => 50,
            'total_price' => 500,
        ]);

        $otcSale = OverTheCounterSale::factory()->create([
            'status' => 'paid',
            'total_amount' => 300,
            'paid_at' => now(),
        ]);
        OverTheCounterSaleItem::factory()->create([
            'over_the_counter_sale_id' => $otcSale->id,
            'medicine_id' => $medicine->id,
            'quantity' => 5,
            'unit_price' => 60,
            'total_price' => 300,
        ]);

        MedicinePurchase::factory()->create([
            'medicine_id' => $medicine->id,
            'quantity' => 20,
            'unit_price' => 10,
            'total_price' => 200,
            'purchased_at' => now(),
        ]);

        Expense::factory()->create([
            'amount' => 100,
            'category' => ExpenseCategory::Supplies,
            'spent_at' => now(),
        ]);

        $this->actingAs($receptionist)
            ->get(route('finance.index'))
            ->assertInertia(
                fn (Assert $page) => $page
                    ->where('finance.totalRevenue', 1800)
                    ->where('finance.medicineSales.total', 800)
                    ->where('finance.medicineSales.prescription', 500)
                    ->where('finance.medicineSales.overTheCounter', 300)
                    ->where('finance.consultationFees.total', 1000)
                    ->where('finance.doctorSharesTotal', 400)
                    ->where('finance.totalExpenses', 700)
                    ->where('finance.netProfit', 1100)
                    ->where('finance.doctorShares.0.name', 'Dr. Finance Share')
                    ->where('finance.doctorShares.0.consultation_count', 1)
                    ->where('finance.doctorShares.0.consultation_revenue', 1000)
                    ->where('finance.doctorShares.0.share_percentage', 40)
                    ->where('finance.doctorShares.0.share_amount', 400)
                    ->where('finance.medicineSalesDetails.0.name', 'Paracetamol')
                    ->where('finance.medicineSalesDetails.0.quantity', 15)
                    ->where('finance.medicineSalesDetails.0.revenue', 800)
                    ->where('finance.medicinePurchaseDetails.0.name', 'Paracetamol')
                    ->where('finance.medicinePurchaseDetails.0.cost', 200)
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

    public function test_finance_page_calculates_inventory_valuation_and_excludes_unpaid_otc(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $medicine = Medicine::factory()->create([
            'name' => 'Amoxicillin',
            'stock_quantity' => 50,
            'purchase_price' => 40,
            'sale_price' => 65,
            'unit_price' => 65,
        ]);

        MedicinePurchase::factory()->create([
            'medicine_id' => $medicine->id,
            'quantity' => 50,
            'unit_price' => 40,
            'total_price' => 2000,
            'purchased_at' => now(),
        ]);

        $paidOtc = OverTheCounterSale::factory()->create([
            'status' => 'paid',
            'total_amount' => 130,
            'paid_at' => now(),
        ]);
        OverTheCounterSaleItem::factory()->create([
            'over_the_counter_sale_id' => $paidOtc->id,
            'medicine_id' => $medicine->id,
            'quantity' => 2,
            'unit_price' => 65,
            'total_price' => 130,
        ]);

        $pendingOtc = OverTheCounterSale::factory()->create([
            'status' => 'pending_payment',
            'total_amount' => 65,
            'paid_at' => null,
        ]);
        OverTheCounterSaleItem::factory()->create([
            'over_the_counter_sale_id' => $pendingOtc->id,
            'medicine_id' => $medicine->id,
            'quantity' => 1,
            'unit_price' => 65,
            'total_price' => 65,
        ]);

        $this->actingAs($receptionist)
            ->get(route('finance.index'))
            ->assertOk()
            ->assertInertia(
                fn (Assert $page) => $page
                    ->where('finance.totalRevenue', 130)
                    ->where('finance.medicineSales.overTheCounter', 130)
                    ->where('finance.medicineSales.overTheCounterCount', 1)
                    ->where('finance.medicineSales.cost', 80)
                    ->where('finance.medicineSales.profit', 50)
                    ->where('finance.pharmacyPurchases', 2000)
                    ->where('finance.purchaseCount', 1)
                    ->where('finance.inventoryValuation.medicineCount', 1)
                    ->where('finance.inventoryValuation.totalUnits', 50)
                    ->where('finance.inventoryValuation.purchaseValue', 2000)
                    ->where('finance.inventoryValuation.saleValue', 3250)
                    ->where('finance.inventoryValuation.potentialProfit', 1250)
                    ->where('finance.medicineSalesDetails.0.cost', 80)
                    ->where('finance.medicineSalesDetails.0.profit', 50)
                    ->where('finance.medicinePurchaseDetails.0.cost', 2000)
                    ->where('finance.medicinePurchaseDetails.0.expected_sale_value', 3250)
                    ->where('finance.medicinePurchaseDetails.0.expected_profit', 1250)
            );
    }

    public function test_finance_page_supports_all_time_period(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $medicine = Medicine::factory()->create([
            'name' => 'Fefixon',
            'stock_quantity' => 100,
            'purchase_price' => 42,
            'sale_price' => 100,
            'unit_price' => 100,
        ]);

        MedicinePurchase::factory()->create([
            'medicine_id' => $medicine->id,
            'quantity' => 100,
            'unit_price' => 42,
            'total_price' => 4200,
            'purchased_at' => now()->subMonths(2),
        ]);

        MedicinePurchase::factory()->create([
            'medicine_id' => $medicine->id,
            'quantity' => 10,
            'unit_price' => 42,
            'total_price' => 420,
            'purchased_at' => now(),
        ]);

        $this->actingAs($receptionist)
            ->get(route('finance.index', ['period' => 'all']))
            ->assertOk()
            ->assertInertia(
                fn (Assert $page) => $page
                    ->where('period', 'all')
                    ->where('finance.pharmacyPurchases', 4620)
                    ->where('finance.purchaseCount', 2)
                    ->where('finance.medicinePurchaseDetails.0.expected_sale_value', 11000)
                    ->where('finance.medicinePurchaseDetails.0.expected_profit', 6380)
            );
    }
}
