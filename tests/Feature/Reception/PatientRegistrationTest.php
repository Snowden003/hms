<?php

namespace Tests\Feature\Reception;

use App\Models\User;
use App\Notifications\NewLabOrderNotification;
use App\Notifications\NewVisitNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PatientRegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_receptionist_can_register_a_patient_with_payment_and_generate_receipt(): void
    {
        Notification::fake();
        Storage::fake('public');

        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create([
            'consultation_fee' => 500,
        ]);

        $response = $this->actingAs($receptionist)
            ->post(route('patients.store'), [
                'first_name' => 'Jane',
                'last_name' => 'Smith',
                'phone' => '555-9876',
                'service_type' => 'doctor_visit',
                'doctor_id' => $doctor->id,
                'fee' => 500,
                'is_paid' => true,
                'paid_amount' => 500,
            ]);

        $response
            ->assertRedirect(route('patients.index'))
            ->assertSessionHas('receipt_invoice');

        $this->assertDatabaseHas('patients', [
            'full_name' => 'Jane Smith',
        ]);

        $this->assertDatabaseHas('visits', [
            'doctor_id' => $doctor->id,
            'service_type' => 'doctor_visit',
        ]);

        $this->assertDatabaseHas('invoices', [
            'total_amount' => 500,
            'paid_amount' => 500,
            'status' => 'paid',
        ]);

        Notification::assertSentTo($doctor, NewVisitNotification::class);
    }

    public function test_laboratory_service_notifies_lab_technicians(): void
    {
        Notification::fake();

        $receptionist = User::factory()->receptionist()->create();
        $labTechnician = User::factory()->labTechnician()->create();

        $this->actingAs($receptionist)
            ->post(route('patients.store'), [
                'first_name' => 'Lab',
                'last_name' => 'Patient',
                'gender' => 'male',
                'service_type' => 'laboratory',
                'fee' => 200,
                'is_paid' => false,
            ])
            ->assertRedirect(route('patients.index'));

        $this->assertDatabaseHas('lab_tests', [
            'name' => 'Laboratory Request',
        ]);

        Notification::assertSentTo($labTechnician, NewLabOrderNotification::class);
    }

    public function test_emergency_service_notifies_doctors(): void
    {
        Notification::fake();

        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create();

        $this->actingAs($receptionist)
            ->post(route('patients.store'), [
                'first_name' => 'Emergency',
                'last_name' => 'Case',
                'gender' => 'male',
                'service_type' => 'emergency',
                'fee' => 300,
                'is_paid' => false,
            ])
            ->assertRedirect(route('patients.index'));

        Notification::assertSentTo($doctor, NewVisitNotification::class);
    }

    public function test_doctor_visit_requires_doctor_id(): void
    {
        $receptionist = User::factory()->receptionist()->create();

        $this->actingAs($receptionist)
            ->post(route('patients.store'), [
                'first_name' => 'No',
                'last_name' => 'Doctor',
                'gender' => 'male',
                'service_type' => 'doctor_visit',
                'fee' => 100,
                'is_paid' => false,
            ])
            ->assertSessionHasErrors('doctor_id');
    }
}
