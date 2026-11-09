<?php

namespace Tests\Feature\Supplier;

use App\Models\Medicine;
use App\Models\MedicinePurchase;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SupplierTest extends TestCase
{
    use RefreshDatabase;

    public function test_pharmacist_can_view_suppliers_index(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        Supplier::factory()->count(3)->create();

        $this->actingAs($pharmacist)
            ->get(route('suppliers.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('suppliers/index')
                ->has('suppliers')
                ->has('metrics')
                ->has('filters'));
    }

    public function test_pharmacist_can_create_a_supplier(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();

        $response = $this->actingAs($pharmacist)
            ->post(route('suppliers.store'), [
                'name' => 'Kabul Pharma Distributors',
                'company_name' => 'Kabul Pharma LLC',
                'contact_person' => 'Ahmad Khan',
                'email' => 'ahmad@kabulpharma.af',
                'phone' => '+93 799 123 456',
                'payment_terms' => 'Net 30',
                'tax_number' => 'TIN-99881',
                'address' => 'District 4, Kabul',
                'is_active' => true,
            ]);

        $supplier = Supplier::where('name', 'Kabul Pharma Distributors')->first();
        $this->assertNotNull($supplier);

        $response->assertRedirect(route('suppliers.show', $supplier));
    }

    public function test_pharmacist_can_view_supplier_show_ledger(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $supplier = Supplier::factory()->create();
        $medicine = Medicine::factory()->create();

        MedicinePurchase::factory()->create([
            'supplier_id' => $supplier->id,
            'medicine_id' => $medicine->id,
            'total_price' => 500,
            'paid_amount' => 200,
            'payment_status' => 'partial',
        ]);

        $this->actingAs($pharmacist)
            ->get(route('suppliers.show', $supplier))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('suppliers/show')
                ->has('supplier')
                ->has('purchases')
                ->has('payments')
                ->has('balance'));
    }

    public function test_pharmacist_can_update_supplier(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $supplier = Supplier::factory()->create(['name' => 'Old Name']);

        $response = $this->actingAs($pharmacist)
            ->put(route('suppliers.update', $supplier), [
                'name' => 'Updated Supplier Name',
                'company_name' => $supplier->company_name,
                'payment_terms' => 'Net 60',
                'is_active' => true,
            ]);

        $response->assertRedirect(route('suppliers.show', $supplier));
        $this->assertDatabaseHas('suppliers', [
            'id' => $supplier->id,
            'name' => 'Updated Supplier Name',
            'payment_terms' => 'Net 60',
        ]);
    }

    public function test_recording_purchase_with_supplier_and_unpaid_status(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $supplier = Supplier::factory()->create();
        $medicine = Medicine::factory()->create(['stock_quantity' => 10]);

        $this->actingAs($pharmacist)
            ->post(route('purchases.store'), [
                'medicine_id' => $medicine->id,
                'quantity' => 50,
                'unit_price' => 20.00,
                'supplier_id' => $supplier->id,
                'payment_status' => 'unpaid',
                'invoice_reference' => 'BILL-1002',
                'due_date' => now()->addDays(30)->format('Y-m-d'),
                'purchased_at' => now()->format('Y-m-d H:i:s'),
            ])
            ->assertRedirect(route('purchases.index'));

        $this->assertDatabaseHas('medicine_purchases', [
            'supplier_id' => $supplier->id,
            'total_price' => 1000.00,
            'paid_amount' => 0.00,
            'payment_status' => 'unpaid',
            'invoice_reference' => 'BILL-1002',
        ]);

        $this->assertEquals(60, $medicine->fresh()->stock_quantity);
    }

    public function test_recording_payment_towards_supplier_payables(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $supplier = Supplier::factory()->create();
        $medicine = Medicine::factory()->create();

        $purchase = MedicinePurchase::factory()->create([
            'supplier_id' => $supplier->id,
            'medicine_id' => $medicine->id,
            'total_price' => 1000.00,
            'paid_amount' => 0.00,
            'payment_status' => 'unpaid',
        ]);

        $response = $this->actingAs($pharmacist)
            ->post(route('suppliers.payments.store', $supplier), [
                'amount' => 600.00,
                'payment_method' => 'bank_transfer',
                'reference_number' => 'TXN-9021',
                'medicine_purchase_id' => $purchase->id,
                'notes' => 'Partial wire transfer payment',
            ]);

        $response->assertRedirect(route('suppliers.show', $supplier));

        $this->assertDatabaseHas('supplier_payments', [
            'supplier_id' => $supplier->id,
            'medicine_purchase_id' => $purchase->id,
            'amount' => 600.00,
            'payment_method' => 'bank_transfer',
            'reference_number' => 'TXN-9021',
        ]);

        $this->assertDatabaseHas('medicine_purchases', [
            'id' => $purchase->id,
            'paid_amount' => 600.00,
            'payment_status' => 'partial',
        ]);
    }

    public function test_doctor_cannot_manage_suppliers(): void
    {
        $doctor = User::factory()->doctor()->create();

        $this->actingAs($doctor)
            ->get(route('suppliers.index'))
            ->assertRedirect($doctor->dashboardRoute());
    }

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get(route('suppliers.index'))
            ->assertRedirect(route('login'));
    }
}
