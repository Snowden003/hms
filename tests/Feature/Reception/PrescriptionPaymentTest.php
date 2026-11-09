<?php

namespace Tests\Feature\Reception;

use App\Enums\UserRole;
use App\Models\Medicine;
use App\Models\Prescription;
use App\Models\PrescriptionItem;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PrescriptionPaymentTest extends TestCase
{
    use RefreshDatabase;

    public function test_pharmacist_can_send_prescription_to_reception_for_payment(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create();
        $visit = Visit::factory()->create(['doctor_id' => $doctor->id]);
        $medicine = Medicine::factory()->create([
            'stock_quantity' => 100,
            'sale_price' => 25.00,
        ]);

        $prescription = Prescription::factory()->create([
            'visit_id' => $visit->id,
            'doctor_id' => $doctor->id,
            'status' => 'sent',
        ]);

        PrescriptionItem::factory()->create([
            'prescription_id' => $prescription->id,
            'medicine_id' => $medicine->id,
            'quantity' => 4,
        ]);

        $response = $this->actingAs($pharmacist)
            ->post(route('prescriptions.send-to-reception', $prescription));

        $response->assertRedirect(route('prescriptions.show', $prescription));
        $response->assertSessionHas('toast', [
            'type' => 'success',
            'message' => 'Prescription sent to reception for payment.',
        ]);

        $this->assertDatabaseHas('prescriptions', [
            'id' => $prescription->id,
            'invoice_id' => true,
        ]);

        $this->assertDatabaseHas('invoices', [
            'patient_id' => $visit->patient_id,
            'visit_id' => $visit->id,
            'total_amount' => 100.00,
            'status' => 'pending',
        ]);

        $this->assertDatabaseHas('invoice_items', [
            'description' => $medicine->name,
            'type' => 'pharmacy',
            'quantity' => 4,
            'total_price' => 100.00,
        ]);

        $this->assertDatabaseHas('notifications', [
            'notifiable_id' => $receptionist->id,
            'notifiable_type' => User::class,
            'type' => 'App\\Notifications\\PrescriptionPaymentNotification',
        ]);

        $response = $this->actingAs($receptionist)
            ->getJson('/api/notifications')
            ->assertOk();

        $data = $response->json();
        $this->assertCount(1, $data);
        $this->assertSame('Prescription Payment', $data[0]['data']['title']);
        $this->assertSame($prescription->id, $data[0]['data']['prescription_id']);
    }

    public function test_reception_dashboard_lists_pending_prescription_payments(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create();
        $visit = Visit::factory()->create(['doctor_id' => $doctor->id]);
        $medicine = Medicine::factory()->create(['sale_price' => 10.00]);

        $prescription = Prescription::factory()->create([
            'visit_id' => $visit->id,
            'doctor_id' => $doctor->id,
            'status' => 'sent',
        ]);

        PrescriptionItem::factory()->create([
            'prescription_id' => $prescription->id,
            'medicine_id' => $medicine->id,
            'quantity' => 2,
        ]);

        $this->actingAs($pharmacist)
            ->post(route('prescriptions.send-to-reception', $prescription));

        $this->actingAs($receptionist)
            ->get(route('dashboards.reception'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('dashboards/reception')
                ->has('pendingPrescriptionPayments', 1));
    }

    public function test_receptionist_can_pay_prescription_invoice_and_receipt_is_generated(): void
    {
        Storage::fake('public');

        $pharmacist = User::factory()->pharmacist()->create();
        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create();
        $visit = Visit::factory()->create(['doctor_id' => $doctor->id]);
        $medicine = Medicine::factory()->create(['sale_price' => 15.00]);

        $prescription = Prescription::factory()->create([
            'visit_id' => $visit->id,
            'doctor_id' => $doctor->id,
            'status' => 'sent',
        ]);

        PrescriptionItem::factory()->create([
            'prescription_id' => $prescription->id,
            'medicine_id' => $medicine->id,
            'quantity' => 3,
        ]);

        $this->actingAs($pharmacist)
            ->post(route('prescriptions.send-to-reception', $prescription));

        $prescription->refresh();
        $invoice = $prescription->invoice;

        $response = $this->actingAs($receptionist)
            ->post(route('invoices.pay', $invoice), ['amount' => $invoice->total_amount]);

        $response->assertRedirect(route('invoices.show', $invoice));

        $this->assertDatabaseHas('invoices', [
            'id' => $invoice->id,
            'status' => 'paid',
            'paid_amount' => $invoice->total_amount,
        ]);

        $path = "receipts/{$invoice->id}.pdf";
        Storage::disk('public')->assertExists($path);

        $this->actingAs($receptionist)
            ->get(route('invoices.receipt', $invoice))
            ->assertOk();
    }

    public function test_paid_invoice_show_includes_linked_prescription(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create();
        $visit = Visit::factory()->create(['doctor_id' => $doctor->id]);
        $medicine = Medicine::factory()->create(['sale_price' => 10.00]);

        $prescription = Prescription::factory()->create([
            'visit_id' => $visit->id,
            'doctor_id' => $doctor->id,
            'status' => 'sent',
        ]);

        PrescriptionItem::factory()->create([
            'prescription_id' => $prescription->id,
            'medicine_id' => $medicine->id,
            'quantity' => 2,
        ]);

        $invoice = $prescription->visit->invoice()->create([
            'patient_id' => $visit->patient_id,
            'invoice_number' => 'INV-' . now()->format('YmdHis'),
            'total_amount' => 20.00,
            'paid_amount' => 20.00,
            'status' => 'paid',
            'paid_at' => now(),
        ]);

        $prescription->update(['invoice_id' => $invoice->id]);

        $this->actingAs($receptionist)
            ->get(route('invoices.show', $invoice))
            ->assertInertia(fn ($page) => $page
                ->component('invoices/show')
                ->where('invoice.id', $invoice->id)
                ->where('prescription.id', $prescription->id)
            );
    }

    public function test_receptionist_can_download_prescription_pdf_for_paid_invoice(): void
    {
        Storage::fake('public');

        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create();
        $visit = Visit::factory()->create(['doctor_id' => $doctor->id]);
        $medicine = Medicine::factory()->create(['sale_price' => 12.00]);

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

        $invoice = $prescription->visit->invoice()->create([
            'patient_id' => $visit->patient_id,
            'invoice_number' => 'INV-' . now()->format('YmdHis'),
            'total_amount' => 60.00,
            'paid_amount' => 60.00,
            'status' => 'paid',
            'paid_at' => now(),
        ]);

        $prescription->update(['invoice_id' => $invoice->id]);

        $this->actingAs($receptionist)
            ->get(route('invoices.prescription', $invoice))
            ->assertOk();

        Storage::disk('public')->assertExists("prescriptions/{$invoice->id}.pdf");
    }
}
