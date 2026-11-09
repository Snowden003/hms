<?php

namespace Tests\Feature\Patient;

use App\Models\LabResult;
use App\Models\LabTest;
use App\Models\Medicine;
use App\Models\Patient;
use App\Models\Prescription;
use App\Models\PrescriptionItem;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PatientMedicalHistoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_patient_show_displays_aggregated_medical_timeline(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create(['name' => 'John Watson']);
        $patient = Patient::factory()->create(['allergies' => 'Penicillin']);
        $medicine = Medicine::factory()->create(['name' => 'Amoxicillin']);

        // Visit with diagnosis and vitals
        $visit = Visit::factory()->create([
            'patient_id' => $patient->id,
            'doctor_id' => $doctor->id,
            'diagnosis' => 'Acute Bronchitis',
            'complaint' => 'Persistent cough and fever',
            'vital_signs' => [
                'blood_pressure' => '120/80',
                'heart_rate' => '72',
                'temperature' => '38.2',
            ],
            'status' => 'completed',
        ]);

        // Prescription for this visit
        $prescription = Prescription::factory()->create([
            'visit_id' => $visit->id,
            'doctor_id' => $doctor->id,
            'status' => 'dispensed',
        ]);

        PrescriptionItem::factory()->create([
            'prescription_id' => $prescription->id,
            'medicine_id' => $medicine->id,
            'dosage' => '500mg',
            'frequency' => 'Three times daily',
        ]);

        // Lab Test with result for this visit
        $labTest = LabTest::factory()->create([
            'visit_id' => $visit->id,
            'doctor_id' => $doctor->id,
            'name' => 'Complete Blood Count (CBC)',
            'status' => 'completed',
        ]);

        LabResult::factory()->create([
            'lab_test_id' => $labTest->id,
            'result' => 'WBC elevated at 12,000/mcL. Normal RBC and platelets.',
        ]);

        $response = $this->actingAs($receptionist)
            ->get(route('patients.show', $patient));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('patients/show')
            ->has('patient')
            ->has('timeline', 3) // 1 consultation + 1 prescription + 1 lab_test
            ->has('latestVitals')
            ->where('latestVitals.blood_pressure', '120/80')
            ->has('diagnoses', 1)
            ->where('diagnoses.0', 'Acute Bronchitis')
            ->has('summary')
            ->where('summary.total_visits', 1)
            ->where('summary.total_prescriptions', 1)
            ->where('summary.total_lab_tests', 1)
        );
    }

    public function test_unauthenticated_user_cannot_view_patient_medical_history(): void
    {
        $patient = Patient::factory()->create();

        $this->get(route('patients.show', $patient))
            ->assertRedirect(route('login'));
    }
}
