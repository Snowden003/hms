<?php

namespace Tests\Feature\Reception;

use App\Enums\UserRole;
use App\Models\Invoice;
use App\Models\Medicine;
use App\Models\Prescription;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PaymentTest extends TestCase
{
    use RefreshDatabase;

    public function test_receptionist_can_record_an_invoice_payment(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $invoice = Invoice::factory()->create([
            'total_amount' => 100,
            'paid_amount' => 0,
            'status' => 'pending',
        ]);

        $this->actingAs($receptionist)
            ->post(route('invoices.pay', $invoice), ['amount' => 100])
            ->assertRedirect(route('invoices.show', $invoice));

        $this->assertDatabaseHas('invoices', [
            'id' => $invoice->id,
            'paid_amount' => 100,
            'status' => 'paid',
        ]);
    }

    public function test_paying_prescription_invoice_marks_it_as_dispensed(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $medicine = Medicine::factory()->create([
            'stock_quantity' => 100,
            'sale_price' => 10.00,
        ]);
        $prescription = Prescription::factory()->create([
            'status' => 'sent',
            'sent_to_pharmacy_at' => now(),
        ]);
        $prescription->items()->create([
            'medicine_id' => $medicine->id,
            'quantity' => 5,
            'dosage' => '1x daily',
            'duration' => '7 days',
            'instructions' => null,
        ]);
        $invoice = Invoice::factory()->create([
            'patient_id' => $prescription->visit->patient_id,
            'visit_id' => $prescription->visit_id,
            'total_amount' => 50,
            'paid_amount' => 0,
            'status' => 'pending',
        ]);
        $prescription->update(['invoice_id' => $invoice->id]);

        $this->actingAs($receptionist)
            ->post(route('invoices.pay', $invoice), ['amount' => 50])
            ->assertRedirect(route('invoices.show', $invoice));

        $this->assertDatabaseHas('prescriptions', [
            'id' => $prescription->id,
            'status' => 'dispensed',
        ]);
        $this->assertDatabaseHas('medicines', [
            'id' => $medicine->id,
            'stock_quantity' => 95,
        ]);
    }

    public function test_receptionist_can_create_an_invoice(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $invoice = Invoice::factory()->make();

        $this->actingAs($receptionist)
            ->post(route('invoices.store'), [
                'patient_id' => $invoice->patient_id,
                'visit_id' => $invoice->visit_id,
                'items' => [
                    [
                        'description' => 'Consultation',
                        'quantity' => 1,
                        'unit_price' => 50,
                    ],
                ],
            ])
            ->assertRedirect(route('invoices.index'));

        $this->assertDatabaseHas('invoices', [
            'patient_id' => $invoice->patient_id,
            'status' => 'pending',
        ]);

        $this->assertDatabaseHas('invoice_items', [
            'description' => 'Consultation',
            'type' => 'visit',
        ]);
    }

    public function test_invoice_items_can_store_a_type(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $invoice = Invoice::factory()->make();

        $this->actingAs($receptionist)
            ->post(route('invoices.store'), [
                'patient_id' => $invoice->patient_id,
                'visit_id' => $invoice->visit_id,
                'items' => [
                    [
                        'description' => 'Blood Test',
                        'type' => 'lab',
                        'quantity' => 1,
                        'unit_price' => 50,
                    ],
                ],
            ])
            ->assertRedirect(route('invoices.index'));

        $this->assertDatabaseHas('invoice_items', [
            'description' => 'Blood Test',
            'type' => 'lab',
        ]);
    }

    public function test_receptionist_can_see_all_payment_checks(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $paidInvoice = Invoice::factory()->create([
            'total_amount' => 100,
            'paid_amount' => 100,
            'status' => 'paid',
            'checked_at' => null,
        ]);
        $pendingInvoice = Invoice::factory()->create([
            'total_amount' => 80,
            'paid_amount' => 0,
            'status' => 'pending',
        ]);

        $response = $this->actingAs($receptionist)
            ->get(route('invoices.payment-checks'))
            ->assertOk();

        $response->assertInertia(
            fn ($page) => $page
                ->component('invoices/payment-checks')
                ->where('invoices.data.0.id', $paidInvoice->id)
                ->has('invoices.data', 2)
        );

        $this->assertDatabaseHas('invoices', ['id' => $pendingInvoice->id]);
    }

    public function test_receptionist_can_mark_a_payment_as_checked(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $invoice = Invoice::factory()->create([
            'total_amount' => 100,
            'paid_amount' => 100,
            'status' => 'paid',
            'checked_at' => null,
        ]);

        $this->actingAs($receptionist)
            ->post(route('invoices.check', $invoice))
            ->assertRedirect();

        $this->assertDatabaseHas('invoices', [
            'id' => $invoice->id,
            'checked_by' => $receptionist->id,
        ]);

        $this->assertNotNull($invoice->fresh()?->checked_at);
    }
}
