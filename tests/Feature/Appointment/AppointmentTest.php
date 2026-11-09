<?php

namespace Tests\Feature\Appointment;

use App\Enums\AppointmentStatus;
use App\Enums\AppointmentType;
use App\Enums\DoctorShift;
use App\Models\Appointment;
use App\Models\Invoice;
use App\Models\Patient;
use App\Models\User;
use App\Models\Visit;
use App\Notifications\AppointmentScheduledNotification;
use App\Notifications\NewVisitNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class AppointmentTest extends TestCase
{
    use RefreshDatabase;

    public function test_receptionist_can_view_appointments_index(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create(['shift' => DoctorShift::Morning]);
        $patient = Patient::factory()->create();

        Appointment::factory()->create([
            'patient_id' => $patient->id,
            'doctor_id' => $doctor->id,
            'appointment_date' => now()->toDateString(),
            'start_time' => '09:00:00',
            'end_time' => '09:30:00',
        ]);

        $this->actingAs($receptionist)
            ->get(route('appointments.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('appointments/index')
                ->has('appointments')
                ->has('doctors')
                ->has('stats')
                ->has('slots')
                ->has('filters'));
    }

    public function test_doctor_can_view_their_appointments(): void
    {
        $doctor1 = User::factory()->doctor()->create(['shift' => DoctorShift::Morning]);
        $doctor2 = User::factory()->doctor()->create(['shift' => DoctorShift::Evening]);

        Appointment::factory()->create(['doctor_id' => $doctor1->id]);
        Appointment::factory()->create(['doctor_id' => $doctor2->id]);

        $this->actingAs($doctor1)
            ->get(route('appointments.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('appointments/index')
                ->where('filters.doctor_id', $doctor1->id));
    }

    public function test_can_fetch_slots_via_slots_endpoint(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create(['shift' => DoctorShift::Morning]);
        $date = now()->addDay()->toDateString();

        $patient = Patient::factory()->create();
        Appointment::factory()->create([
            'doctor_id' => $doctor->id,
            'patient_id' => $patient->id,
            'appointment_date' => $date,
            'start_time' => '09:00:00',
            'end_time' => '09:30:00',
            'status' => AppointmentStatus::Scheduled,
        ]);

        $response = $this->actingAs($receptionist)
            ->getJson(route('appointments.slots', [
                'doctor_id' => $doctor->id,
                'date' => $date,
            ]));

        $response->assertOk()
            ->assertJsonPath('doctor.id', $doctor->id)
            ->assertJsonPath('date', $date);

        $slots = $response->json('slots');
        $this->assertNotEmpty($slots);

        // Find the 09:00 - 09:30 slot
        $bookedSlot = collect($slots)->firstWhere('start_time', '09:00');
        $this->assertNotNull($bookedSlot);
        $this->assertFalse($bookedSlot['is_available']);
        $this->assertEquals($patient->full_name, $bookedSlot['appointment']['patient_name']);

        // Find the 09:30 - 10:00 slot
        $freeSlot = collect($slots)->firstWhere('start_time', '09:30');
        $this->assertNotNull($freeSlot);
        $this->assertTrue($freeSlot['is_available']);
    }

    public function test_receptionist_can_schedule_an_appointment(): void
    {
        Notification::fake();

        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create();
        $patient = Patient::factory()->create();
        $date = now()->addDays(2)->toDateString();

        $response = $this->actingAs($receptionist)
            ->post(route('appointments.store'), [
                'patient_id' => $patient->id,
                'doctor_id' => $doctor->id,
                'appointment_date' => $date,
                'start_time' => '10:00',
                'end_time' => '10:30',
                'type' => AppointmentType::Consultation->value,
                'reason' => 'Patient has persistent headache',
            ]);

        $response->assertSessionHasNoErrors();
        $response->assertRedirect();

        $appointment = Appointment::where('patient_id', $patient->id)->first();
        $this->assertNotNull($appointment);
        $this->assertStringStartsWith('APT-', $appointment->appointment_number);
        $this->assertEquals(AppointmentStatus::Scheduled, $appointment->status);
        $this->assertEquals($receptionist->id, $appointment->created_by);

        Notification::assertSentTo($doctor, AppointmentScheduledNotification::class);
    }

    public function test_prevents_overlapping_appointments_for_the_same_doctor(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create();
        $patient1 = Patient::factory()->create();
        $patient2 = Patient::factory()->create();
        $date = now()->addDays(2)->toDateString();

        // Create initial appointment 10:00 - 10:30
        Appointment::factory()->create([
            'patient_id' => $patient1->id,
            'doctor_id' => $doctor->id,
            'appointment_date' => $date,
            'start_time' => '10:00:00',
            'end_time' => '10:30:00',
            'status' => AppointmentStatus::Scheduled,
        ]);

        // Attempt overlapping appointment 10:15 - 10:45
        $response = $this->actingAs($receptionist)
            ->post(route('appointments.store'), [
                'patient_id' => $patient2->id,
                'doctor_id' => $doctor->id,
                'appointment_date' => $date,
                'start_time' => '10:15',
                'end_time' => '10:45',
                'type' => AppointmentType::Consultation->value,
            ]);

        $response->assertSessionHasErrors(['start_time']);
        $this->assertEquals(1, Appointment::count());
    }

    public function test_receptionist_can_check_in_patient_and_creates_visit_and_invoice(): void
    {
        Notification::fake();

        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create(['consultation_fee' => 500]);
        $patient = Patient::factory()->create();

        $appointment = Appointment::factory()->create([
            'patient_id' => $patient->id,
            'doctor_id' => $doctor->id,
            'appointment_date' => now()->toDateString(),
            'start_time' => '11:00:00',
            'end_time' => '11:30:00',
            'status' => AppointmentStatus::Scheduled,
            'reason' => 'Chronic pain follow up',
        ]);

        $response = $this->actingAs($receptionist)
            ->post(route('appointments.check-in', $appointment));

        $response->assertSessionHasNoErrors();
        $response->assertRedirect();

        $appointment->refresh();
        $this->assertEquals(AppointmentStatus::Arrived, $appointment->status);
        $this->assertNotNull($appointment->visit_id);

        $visit = Visit::find($appointment->visit_id);
        $this->assertNotNull($visit);
        $this->assertEquals($patient->id, $visit->patient_id);
        $this->assertEquals($doctor->id, $visit->doctor_id);
        $this->assertEquals('waiting', $visit->status);

        $invoice = Invoice::where('visit_id', $visit->id)->first();
        $this->assertNotNull($invoice);
        $this->assertEquals(500, (float) $invoice->total_amount);

        Notification::assertSentTo($doctor, NewVisitNotification::class);
    }

    public function test_cannot_check_in_already_checked_in_appointment(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $visit = Visit::factory()->create();
        $appointment = Appointment::factory()->create([
            'visit_id' => $visit->id,
            'status' => AppointmentStatus::Arrived,
        ]);

        $response = $this->actingAs($receptionist)
            ->post(route('appointments.check-in', $appointment));

        $response->assertRedirect();
        $this->assertEquals($visit->id, $appointment->fresh()->visit_id);
    }

    public function test_can_update_appointment_status(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $appointment = Appointment::factory()->create([
            'status' => AppointmentStatus::Scheduled,
        ]);

        $response = $this->actingAs($receptionist)
            ->patch(route('appointments.status', $appointment), [
                'status' => AppointmentStatus::Confirmed->value,
            ]);

        $response->assertSessionHasNoErrors();
        $response->assertRedirect();
        $this->assertEquals(AppointmentStatus::Confirmed, $appointment->fresh()->status);
    }

    public function test_can_cancel_an_appointment_with_reason(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $appointment = Appointment::factory()->create([
            'status' => AppointmentStatus::Scheduled,
        ]);

        $response = $this->actingAs($receptionist)
            ->patch(route('appointments.status', $appointment), [
                'status' => AppointmentStatus::Cancelled->value,
                'cancellation_reason' => 'Patient called to reschedule for next week.',
            ]);

        $response->assertSessionHasNoErrors();
        $appointment->refresh();
        $this->assertEquals(AppointmentStatus::Cancelled, $appointment->status);
        $this->assertEquals('Patient called to reschedule for next week.', $appointment->cancellation_reason);
    }
}
