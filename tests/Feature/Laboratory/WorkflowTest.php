<?php

namespace Tests\Feature\Laboratory;

use App\Enums\UserRole;
use App\Models\LabTest;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_lab_technician_can_record_a_result(): void
    {
        $technician = User::factory()->labTechnician()->create();
        $doctor = User::factory()->doctor()->create();
        $visit = Visit::factory()->create(['doctor_id' => $doctor->id]);

        $labTest = LabTest::factory()->create([
            'visit_id' => $visit->id,
            'doctor_id' => $doctor->id,
            'status' => 'in-progress',
        ]);

        $this->actingAs($technician)
            ->post(route('lab-tests.result', $labTest), [
                'result' => 'All values within normal range.',
                'remarks' => 'No action needed.',
            ])
            ->assertRedirect(route('lab-tests.show', $labTest));

        $this->assertDatabaseHas('lab_results', [
            'lab_test_id' => $labTest->id,
            'technician_id' => $technician->id,
        ]);

        $this->assertDatabaseHas('lab_tests', [
            'id' => $labTest->id,
            'status' => 'completed',
        ]);
    }

    public function test_laboratory_dashboard_loads_lab_orders(): void
    {
        $technician = User::factory()->labTechnician()->create();
        LabTest::factory()->count(3)->create(['status' => 'pending']);

        $this->actingAs($technician)
            ->get(route('dashboards.laboratory'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('dashboards/laboratory')
                ->has('stats')
                ->has('labOrders'));
    }
}
