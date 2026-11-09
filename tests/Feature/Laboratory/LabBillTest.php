<?php

namespace Tests\Feature\Laboratory;

use App\Enums\UserRole;
use App\Models\Invoice;
use App\Models\LabTest;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class LabBillTest extends TestCase
{
    use RefreshDatabase;

    public function test_lab_technician_can_send_completed_lab_test_to_reception(): void
    {
        $technician = User::factory()->labTechnician()->create();
        $doctor = User::factory()->doctor()->create();
        $visit = Visit::factory()->create(['doctor_id' => $doctor->id]);
        $labTest = LabTest::factory()->create([
            'visit_id' => $visit->id,
            'doctor_id' => $doctor->id,
            'status' => 'completed',
            'completed_at' => now(),
        ]);

        $this->actingAs($technician)
            ->post(route('lab-tests.send-to-reception', $labTest), ['amount' => 250])
            ->assertRedirect(route('lab-tests.show', $labTest));

        $labTest->refresh();

        $this->assertNotNull($labTest->invoice_id);
        $this->assertDatabaseHas('invoices', [
            'id' => $labTest->invoice_id,
            'total_amount' => 250,
            'status' => 'pending',
        ]);
        $this->assertDatabaseHas('invoice_items', [
            'invoice_id' => $labTest->invoice_id,
            'description' => $labTest->name,
            'type' => 'lab',
            'quantity' => 1,
            'unit_price' => 250,
            'total_price' => 250,
            'billable_id' => $labTest->id,
            'billable_type' => $labTest->getMorphClass(),
        ]);
    }

    public function test_non_completed_lab_test_cannot_be_sent_to_reception(): void
    {
        $technician = User::factory()->labTechnician()->create();
        $labTest = LabTest::factory()->create(['status' => 'in-progress']);

        $this->actingAs($technician)
            ->post(route('lab-tests.send-to-reception', $labTest), ['amount' => 250])
            ->assertRedirect(route('lab-tests.show', $labTest));

        $this->assertNull($labTest->fresh()?->invoice_id);
    }

    public function test_lab_test_cannot_be_sent_to_reception_twice(): void
    {
        $technician = User::factory()->labTechnician()->create();
        $labTest = LabTest::factory()->create([
            'status' => 'completed',
            'completed_at' => now(),
            'invoice_id' => Invoice::factory()->create(),
        ]);

        $this->actingAs($technician)
            ->post(route('lab-tests.send-to-reception', $labTest), ['amount' => 250])
            ->assertRedirect(route('lab-tests.show', $labTest));

        $this->assertCount(1, Invoice::all());
    }

    public function test_receptionist_can_view_lab_tests(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $labTest = LabTest::factory()->create();

        $this->actingAs($receptionist)
            ->get(route('lab-tests.index'))
            ->assertOk();

        $this->actingAs($receptionist)
            ->get(route('lab-tests.show', $labTest))
            ->assertOk();
    }

    public function test_receptionist_cannot_create_lab_tests(): void
    {
        $receptionist = User::factory()->receptionist()->create();

        $this->actingAs($receptionist)
            ->get(route('lab-tests.create'))
            ->assertRedirect();

        $this->actingAs($receptionist)
            ->post(route('lab-tests.store'), [])
            ->assertRedirect();
    }

    public function test_reception_dashboard_includes_pending_lab_payments(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $labTest = LabTest::factory()->create([
            'status' => 'completed',
            'completed_at' => now(),
        ]);

        $invoice = Invoice::factory()->create([
            'status' => 'pending',
            'total_amount' => 300,
        ]);
        $labTest->update(['invoice_id' => $invoice->id]);

        $this->actingAs($receptionist)
            ->get(route('dashboards.reception'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('dashboards/reception')
                ->has('pendingLabPayments')
                ->where('pendingLabPayments.0.id', $labTest->id));
    }

    public function test_sending_lab_test_to_reception_notifies_receptionists(): void
    {
        Notification::fake();

        $technician = User::factory()->labTechnician()->create();
        $receptionist = User::factory()->receptionist()->create();
        $labTest = LabTest::factory()->create([
            'status' => 'completed',
            'completed_at' => now(),
        ]);

        $this->actingAs($technician)
            ->post(route('lab-tests.send-to-reception', $labTest), ['amount' => 400]);

        Notification::assertSentTo(
            $receptionist,
            \App\Notifications\LabBillNotification::class,
            fn ($notification) => $notification->amount === 400.0 && $notification->labTest->id === $labTest->id
        );
    }
}
