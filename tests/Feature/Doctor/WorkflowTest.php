<?php

namespace Tests\Feature\Doctor;

use App\Enums\UserRole;
use App\Models\Medicine;
use App\Models\Patient;
use App\Models\Prescription;
use App\Models\PrescriptionItem;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_doctor_can_write_a_prescription(): void
    {
        $doctor = User::factory()->doctor()->create();
        $visit = Visit::factory()->create([
            'doctor_id' => $doctor->id,
            'status' => 'in-progress',
        ]);
        $medicine = Medicine::factory()->create(['stock_quantity' => 100]);

        $this->actingAs($doctor)
            ->post(route('prescriptions.store'), [
                'visit_id' => $visit->id,
                'patient_guidance' => 'Rest well and drink plenty of fluids.',
                'items' => [
                    [
                        'medicine_id' => $medicine->id,
                        'quantity' => 2,
                        'dosage' => '500mg',
                        'duration' => '5 days',
                    ],
                ],
            ])
            ->assertRedirect(route('prescriptions.index'));

        $this->assertDatabaseHas('prescriptions', [
            'visit_id' => $visit->id,
            'doctor_id' => $doctor->id,
            'status' => 'pending',
        ]);

        $this->assertDatabaseHas('prescription_items', [
            'medicine_id' => $medicine->id,
            'quantity' => 2,
        ]);
    }

    public function test_doctor_can_write_and_send_prescription_to_pharmacy(): void
    {
        $doctor = User::factory()->doctor()->create();
        $pharmacist = User::factory()->pharmacist()->create();
        $visit = Visit::factory()->create([
            'doctor_id' => $doctor->id,
            'status' => 'in-progress',
        ]);
        $medicine = Medicine::factory()->create(['stock_quantity' => 100]);

        $this->actingAs($doctor)
            ->post(route('prescriptions.store'), [
                'visit_id' => $visit->id,
                'patient_guidance' => 'Rest well and drink plenty of fluids.',
                'send_to_pharmacy' => true,
                'items' => [
                    [
                        'medicine_id' => $medicine->id,
                        'quantity' => 2,
                        'dosage' => '500mg',
                        'duration' => '5 days',
                    ],
                ],
            ])
            ->assertRedirect(route('visits.show', $visit));

        $this->assertDatabaseHas('prescriptions', [
            'visit_id' => $visit->id,
            'doctor_id' => $doctor->id,
            'status' => 'sent',
        ]);

        $this->assertDatabaseHas('prescription_items', [
            'medicine_id' => $medicine->id,
            'quantity' => 2,
        ]);

        $this->assertCount(1, $pharmacist->fresh()->unreadNotifications);
    }

    public function test_visit_show_page_includes_medicines_for_prescription_form(): void
    {
        $doctor = User::factory()->doctor()->create();
        $visit = Visit::factory()->create([
            'doctor_id' => $doctor->id,
        ]);
        Medicine::factory()->create(['stock_quantity' => 50]);

        $this->actingAs($doctor)
            ->get(route('visits.show', $visit))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('visits/show')
                ->has('medicines'));
    }

    public function test_doctor_can_send_existing_prescription_to_pharmacy(): void
    {
        $doctor = User::factory()->doctor()->create();
        $pharmacist = User::factory()->pharmacist()->create();
        $visit = Visit::factory()->create([
            'doctor_id' => $doctor->id,
        ]);
        $medicine = Medicine::factory()->create(['stock_quantity' => 100]);
        $prescription = Prescription::factory()->create([
            'visit_id' => $visit->id,
            'doctor_id' => $doctor->id,
            'status' => 'pending',
        ]);
        PrescriptionItem::factory()->create([
            'prescription_id' => $prescription->id,
            'medicine_id' => $medicine->id,
            'quantity' => 3,
        ]);

        $this->actingAs($doctor)
            ->post(route('prescriptions.send-to-pharmacy', $prescription))
            ->assertRedirect(route('prescriptions.index'));

        $this->assertDatabaseHas('prescriptions', [
            'id' => $prescription->id,
            'status' => 'sent',
        ]);

        $this->assertCount(1, $pharmacist->fresh()->unreadNotifications);
    }

    public function test_doctor_can_request_a_lab_test(): void
    {
        $doctor = User::factory()->doctor()->create();
        $labTechnician = User::factory()->labTechnician()->create();
        $visit = Visit::factory()->create([
            'doctor_id' => $doctor->id,
        ]);

        $this->actingAs($doctor)
            ->post(route('lab-tests.store'), [
                'visit_id' => $visit->id,
                'name' => 'CBC',
                'notes' => 'Routine check',
                'priority' => 'normal',
            ])
            ->assertRedirect(route('lab-tests.index'));

        $this->assertDatabaseHas('lab_tests', [
            'visit_id' => $visit->id,
            'name' => 'CBC',
            'status' => 'pending',
        ]);

        $this->assertCount(1, $labTechnician->fresh()->unreadNotifications);
        $this->assertEquals(
            'New Laboratory Order',
            $labTechnician->fresh()->unreadNotifications->first()->data['title'],
        );
    }

    public function test_lab_test_create_page_shows_all_patients_and_visits(): void
    {
        $doctor = User::factory()->doctor()->create();
        $patientOne = Patient::factory()->create();
        $patientTwo = Patient::factory()->create();

        Visit::factory()->create([
            'patient_id' => $patientOne->id,
            'doctor_id' => $doctor->id,
            'status' => 'waiting',
        ]);

        Visit::factory()->create([
            'patient_id' => $patientOne->id,
            'doctor_id' => $doctor->id,
            'status' => 'completed',
        ]);

        Visit::factory()->create([
            'patient_id' => $patientTwo->id,
            'doctor_id' => $doctor->id,
            'status' => 'in-progress',
        ]);

        $this->actingAs($doctor)
            ->get(route('lab-tests.create'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('lab-tests/create')
                ->has('patients', 2)
                ->has('visits', 3));
    }

    public function test_doctor_dashboard_loads_with_stats(): void
    {
        $doctor = User::factory()->doctor()->create();
        Visit::factory()->count(2)->create(['doctor_id' => $doctor->id]);

        $this->actingAs($doctor)
            ->get(route('dashboards.doctor'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('dashboards/doctor')
                ->has('doctor')
                ->has('visits')
                ->has('patients')
                ->has('newPatients')
                ->has('completedPatients')
                ->has('timeOfDay'));
    }

    public function test_doctor_dashboard_includes_new_and_completed_patients(): void
    {
        $doctor = User::factory()->doctor()->create();
        $patient = Patient::factory()->create();
        $newVisit = Visit::factory()->create([
            'doctor_id' => $doctor->id,
            'patient_id' => $patient->id,
            'status' => 'waiting',
        ]);
        $completedVisit = Visit::factory()->create([
            'doctor_id' => $doctor->id,
            'patient_id' => $patient->id,
            'status' => 'completed',
            'completed_at' => now(),
        ]);

        $this->actingAs($doctor)
            ->get(route('dashboards.doctor'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('dashboards/doctor')
                ->has('newPatients')
                ->where('newPatients.0.patient_name', $patient->full_name)
                ->where('newPatients.0.status', 'waiting')
                ->has('completedPatients')
                ->where('completedPatients.0.patient_name', $patient->full_name));
    }

    public function test_doctor_can_update_profile(): void
    {
        $doctor = User::factory()->doctor()->create();

        $this->actingAs($doctor)
            ->put(route('dashboards.doctor.profile.update'), [
                'specialty' => 'قلب و عروق',
                'phone' => '0700123456',
                'license_number' => 'MED-001',
                'bio' => 'دکتر متخصص قلب',
                'consultation_fee' => 500,
            ])
            ->assertRedirect(route('dashboards.doctor'));

        $this->assertDatabaseHas('users', [
            'id' => $doctor->id,
            'specialty' => 'قلب و عروق',
            'consultation_fee' => 500,
        ]);
    }

    public function test_shared_data_includes_waiting_patients_count_for_doctors(): void
    {
        $doctor = User::factory()->doctor()->create();
        Visit::factory()->count(3)->create([
            'doctor_id' => $doctor->id,
            'status' => 'waiting',
        ]);
        Visit::factory()->count(2)->create([
            'doctor_id' => $doctor->id,
            'status' => 'completed',
        ]);

        $this->actingAs($doctor)
            ->get(route('dashboards.doctor'))
            ->assertInertia(fn ($page) => $page
                ->where('waitingPatientsCount', 3));
    }

    public function test_waiting_patients_count_is_zero_for_non_doctor_users(): void
    {
        $receptionist = User::factory()->create(['role' => UserRole::Receptionist]);
        $doctor = User::factory()->doctor()->create();
        Visit::factory()->count(3)->create([
            'doctor_id' => $doctor->id,
            'status' => 'waiting',
        ]);

        $this->actingAs($receptionist)
            ->get(route('dashboards.reception'))
            ->assertInertia(fn ($page) => $page
                ->where('waitingPatientsCount', 0));
    }

    public function test_prescriptions_index_shows_patient_details_link_without_sales_section(): void
    {
        $doctor = User::factory()->doctor()->create();
        $patient = Patient::factory()->create();
        $visit = Visit::factory()->create([
            'doctor_id' => $doctor->id,
            'patient_id' => $patient->id,
        ]);
        Prescription::factory()->create([
            'visit_id' => $visit->id,
            'doctor_id' => $doctor->id,
        ]);

        $this->actingAs($doctor)
            ->get(route('prescriptions.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('prescriptions/index')
                ->has('prescriptions.data.0.visit.patient.id')
                ->where('prescriptions.data.0.visit.patient.id', $patient->id)
                ->missing('recentSales')
                ->missing('medicines'));
    }

    public function test_creating_visit_sends_notification_to_assigned_doctor(): void
    {
        $receptionist = User::factory()->create(['role' => UserRole::Receptionist]);
        $doctor = User::factory()->doctor()->create();
        $patient = Patient::factory()->create();

        $this->actingAs($receptionist)
            ->post(route('visits.store'), [
                'patient_id' => $patient->id,
                'doctor_id' => $doctor->id,
                'service_type' => 'doctor_visit',
                'status' => 'waiting',
                'complaint' => 'Headache',
            ])
            ->assertRedirect(route('visits.index'));

        $this->assertCount(1, $doctor->fresh()->unreadNotifications);
        $this->assertEquals(
            $patient->full_name,
            $doctor->fresh()->unreadNotifications->first()->data['patient_name'],
        );
    }

    public function test_creating_visit_without_doctor_notifies_all_doctors(): void
    {
        $receptionist = User::factory()->create(['role' => UserRole::Receptionist]);
        $doctor1 = User::factory()->doctor()->create();
        $doctor2 = User::factory()->doctor()->create();
        $patient = Patient::factory()->create();

        $this->actingAs($receptionist)
            ->post(route('visits.store'), [
                'patient_id' => $patient->id,
                'service_type' => 'doctor_visit',
                'status' => 'waiting',
                'complaint' => 'Fever',
            ])
            ->assertRedirect(route('visits.index'));

        $this->assertCount(1, $doctor1->fresh()->unreadNotifications);
        $this->assertCount(1, $doctor2->fresh()->unreadNotifications);
    }

    public function test_doctor_can_update_visit_clinical_notes(): void
    {
        $doctor = User::factory()->doctor()->create();
        $visit = Visit::factory()->create([
            'doctor_id' => $doctor->id,
            'status' => 'in-progress',
            'complaint' => 'Old complaint',
        ]);

        $this->actingAs($doctor)
            ->put(route('visits.update', $visit), [
                'status' => 'completed',
                'complaint' => 'Headache and fever',
                'diagnosis' => 'Viral infection',
                'notes' => 'Patient appeared fatigued.',
                'treatment_plan' => 'Rest and fluids.',
                'follow_up_date' => now()->addDays(7)->format('Y-m-d'),
                'vital_signs' => [
                    'blood_pressure' => '120/80',
                    'pulse' => 72,
                    'temperature' => 37.5,
                    'weight' => 70,
                    'oxygen_saturation' => 98,
                ],
            ])
            ->assertRedirect(route('visits.show', $visit));

        $this->assertDatabaseHas('visits', [
            'id' => $visit->id,
            'complaint' => 'Headache and fever',
            'diagnosis' => 'Viral infection',
            'treatment_plan' => 'Rest and fluids.',
            'status' => 'completed',
        ]);
    }

    public function test_visit_update_requires_complaint(): void
    {
        $doctor = User::factory()->doctor()->create();
        $visit = Visit::factory()->create(['doctor_id' => $doctor->id]);

        $this->actingAs($doctor)
            ->put(route('visits.update', $visit), [
                'status' => 'in-progress',
                'complaint' => '',
            ])
            ->assertSessionHasErrors('complaint');
    }

    public function test_visit_update_validates_vital_signs_ranges(): void
    {
        $doctor = User::factory()->doctor()->create();
        $visit = Visit::factory()->create(['doctor_id' => $doctor->id]);

        $this->actingAs($doctor)
            ->put(route('visits.update', $visit), [
                'complaint' => 'Test complaint',
                'vital_signs' => [
                    'pulse' => 999,
                    'oxygen_saturation' => 10,
                ],
            ])
            ->assertSessionHasErrors(['vital_signs.pulse', 'vital_signs.oxygen_saturation']);
    }

    public function test_doctor_patients_page_loads_with_patient_details(): void
    {
        $doctor = User::factory()->doctor()->create();
        $patient = Patient::factory()->create([
            'gender' => 'male',
            'national_id' => '1234567890',
            'date_of_birth' => '1990-01-15',
            'address' => 'Kabul, Afghanistan',
        ]);
        Visit::factory()->create([
            'doctor_id' => $doctor->id,
            'patient_id' => $patient->id,
            'status' => 'waiting',
        ]);

        $this->actingAs($doctor)
            ->get(route('dashboards.doctor.patients'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('doctor/my-patients')
                ->has('visits.data.0')
                ->where('visits.data.0.patient.full_name', $patient->full_name)
                ->where('visits.data.0.patient.gender', 'male')
                ->where('visits.data.0.patient.national_id', '1234567890')
                ->has('visits.data.0.patient.date_of_birth')
                ->where('visits.data.0.patient.address', 'Kabul, Afghanistan')
                ->where('visits.data.0.status', 'waiting'));
    }
}
