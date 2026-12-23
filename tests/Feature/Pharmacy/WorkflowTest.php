<?php

namespace Tests\Feature\Pharmacy;

use App\Models\Invoice;
use App\Models\Medicine;
use App\Models\OverTheCounterSale;
use App\Models\OverTheCounterSaleItem;
use App\Models\Prescription;
use App\Models\PrescriptionItem;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_pharmacist_can_dispense_a_prescription(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $doctor = User::factory()->doctor()->create();
        $visit = Visit::factory()->create(['doctor_id' => $doctor->id]);
        $medicine = Medicine::factory()->create(['stock_quantity' => 100]);

        $prescription = Prescription::factory()->create([
            'visit_id' => $visit->id,
            'doctor_id' => $doctor->id,
            'status' => 'sent',
        ]);

        PrescriptionItem::factory()->create([
            'prescription_id' => $prescription->id,
            'medicine_id' => $medicine->id,
            'quantity' => 5,
        ]);

        $this->actingAs($pharmacist)
            ->post(route('prescriptions.dispense', $prescription))
            ->assertRedirect(route('prescriptions.index'));

        $this->assertDatabaseHas('prescriptions', [
            'id' => $prescription->id,
            'status' => 'dispensed',
        ]);

        $this->assertDatabaseHas('medicines', [
            'id' => $medicine->id,
            'stock_quantity' => 95,
        ]);
    }

    public function test_pharmacy_dashboard_loads_prescription_queue(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        Prescription::factory()->count(3)->create(['status' => 'sent']);

        $this->actingAs($pharmacist)
            ->get(route('dashboards.pharmacy'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('dashboards/pharmacy')
                ->has('stats')
                ->has('prescriptionQueue'));
    }

    public function test_pharmacy_dashboard_reflects_paid_prescription_sales(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $doctor = User::factory()->doctor()->create();
        $visit = Visit::factory()->create(['doctor_id' => $doctor->id]);
        $medicine = Medicine::factory()->create([
            'stock_quantity' => 100,
            'sale_price' => 50.00,
        ]);

        $invoice = Invoice::factory()->create([
            'patient_id' => $visit->patient_id,
            'visit_id' => $visit->id,
            'total_amount' => 100.00,
            'paid_amount' => 100.00,
            'status' => 'paid',
            'paid_at' => now(),
        ]);

        $prescription = Prescription::factory()->create([
            'visit_id' => $visit->id,
            'doctor_id' => $doctor->id,
            'status' => 'sent',
            'invoice_id' => $invoice->id,
        ]);

        PrescriptionItem::factory()->create([
            'prescription_id' => $prescription->id,
            'medicine_id' => $medicine->id,
            'quantity' => 2,
        ]);

        $this->actingAs($pharmacist)
            ->get(route('dashboards.pharmacy'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('dashboards/pharmacy')
                ->has('charts.labels')
                ->has('charts.sales')
                ->has('charts.purchases')
                ->where('totals.sales.today', 100)
                ->where('charts.sales.14', 100));
    }

    public function test_pharmacy_dashboard_reflects_paid_otc_sales(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $medicine = Medicine::factory()->create([
            'stock_quantity' => 100,
            'sale_price' => 25.00,
        ]);

        $sale = OverTheCounterSale::factory()->create([
            'status' => 'paid',
            'total_amount' => 250.00,
            'paid_at' => now(),
        ]);

        OverTheCounterSaleItem::factory()->create([
            'over_the_counter_sale_id' => $sale->id,
            'medicine_id' => $medicine->id,
            'quantity' => 10,
            'unit_price' => 25.00,
            'total_price' => 250.00,
        ]);

        $this->actingAs($pharmacist)
            ->get(route('dashboards.pharmacy'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('dashboards/pharmacy')
                ->where('totals.sales.today', 250));
    }

    public function test_pharmacy_dashboard_reports_purchase_cost_and_selling_value_consistently(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        Medicine::factory()->create([
            'stock_quantity' => 10,
            'purchase_price' => 40.00,
            'sale_price' => 65.00,
            'unit_price' => 65.00,
        ]);

        $this->actingAs($pharmacist)
            ->get(route('dashboards.pharmacy'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('dashboards/pharmacy')
                ->where('inventoryValue', 400)
                ->where('inventorySaleValue', 650));
    }
}
