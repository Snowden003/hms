<?php

namespace Tests\Feature\Reception;

use App\Enums\VisitType;
use App\Models\Patient;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class ReceptionDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_receptionist_can_view_reception_dashboard(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create();
        $patient = Patient::factory()->create();

        Visit::factory()->create([
            'patient_id' => $patient->id,
            'doctor_id' => $doctor->id,
            'status' => 'waiting',
            'service_type' => VisitType::DoctorVisit,
        ]);

        $response = $this->actingAs($receptionist)
            ->get(route('dashboards.reception'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('dashboards/reception')
            ->has('activeQueue')
            ->has('doctors')
            ->has('stats')
            ->has('totalUnpaidAmount')
            ->has('availablePatients')
        );
    }

    public function test_receptionist_can_quick_check_in_a_patient(): void
    {
        Notification::fake();

        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create();
        $patient = Patient::factory()->create();

        $response = $this->actingAs($receptionist)
            ->post(route('dashboards.reception.check-in'), [
                'patient_id' => $patient->id,
                'doctor_id' => $doctor->id,
                'service_type' => 'emergency',
                'complaint' => 'Severe acute abdominal pain',
            ]);

        $response->assertRedirect(route('dashboards.reception'));

        $this->assertDatabaseHas('visits', [
            'patient_id' => $patient->id,
            'doctor_id' => $doctor->id,
            'service_type' => VisitType::Emergency,
            'status' => 'waiting',
            'complaint' => 'Severe acute abdominal pain',
        ]);
    }

    public function test_receptionist_can_update_queue_status(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $patient = Patient::factory()->create();
        $visit = Visit::factory()->create([
            'patient_id' => $patient->id,
            'status' => 'waiting',
        ]);

        $response = $this->actingAs($receptionist)
            ->post(route('dashboards.reception.queue.status', $visit), [
                'status' => 'in-progress',
            ]);

        $response->assertRedirect(route('dashboards.reception'));

        $this->assertDatabaseHas('visits', [
            'id' => $visit->id,
            'status' => 'in-progress',
        ]);
    }

    public function test_patient_create_route_redirects_to_reception_dashboard_with_register_flag(): void
    {
        $receptionist = User::factory()->receptionist()->create();

        $response = $this->actingAs($receptionist)
            ->get(route('patients.create'));

        $response->assertRedirect(route('dashboards.reception', ['register' => 1]));
    }

    public function test_receptionist_can_register_new_patient(): void
    {
        Notification::fake();

        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create([
            'consultation_fee' => 500,
        ]);

        $response = $this->actingAs($receptionist)
            ->post(route('patients.store'), [
                'first_name' => 'Ahmad',
                'last_name' => 'Rahimi',
                'phone' => '0700123456',
                'gender' => 'male',
                'service_type' => VisitType::DoctorVisit->value,
                'doctor_id' => $doctor->id,
                'fee' => 500,
                'is_paid' => true,
                'paid_amount' => 500,
            ]);

        $response->assertSessionHasNoErrors();

        $this->assertDatabaseHas('patients', [
            'first_name' => 'Ahmad',
            'last_name' => 'Rahimi',
            'phone' => '0700123456',
        ]);

        $this->assertDatabaseHas('visits', [
            'doctor_id' => $doctor->id,
            'service_type' => VisitType::DoctorVisit,
        ]);
    }
}
