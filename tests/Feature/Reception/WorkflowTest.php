<?php

namespace Tests\Feature\Reception;

use App\Enums\UserRole;
use App\Models\InvoiceItem;
use App\Models\Patient;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_receptionist_can_register_a_patient(): void
    {
        $user = User::factory()->receptionist()->create();

        $this->actingAs($user)
            ->post(route('patients.store'), [
                'first_name' => 'John',
                'last_name' => 'Doe',
                'phone' => '555-1234',
                'gender' => 'male',
                'service_type' => 'doctor_visit',
                'doctor_id' => User::factory()->doctor()->create()->id,
                'fee' => 100,
                'is_paid' => false,
            ])
            ->assertRedirect(route('patients.index'));

        $this->assertDatabaseHas('patients', ['full_name' => 'John Doe']);
    }

    public function test_receptionist_can_create_a_visit_for_a_patient(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create();
        $patient = Patient::factory()->create();

        $this->actingAs($receptionist)
            ->post(route('visits.store'), [
                'patient_id' => $patient->id,
                'doctor_id' => $doctor->id,
                'complaint' => 'Headache',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('visits', [
            'patient_id' => $patient->id,
            'doctor_id' => $doctor->id,
            'status' => 'waiting',
        ]);
    }

    public function test_reception_dashboard_loads_with_real_data(): void
    {
        $user = User::factory()->receptionist()->create();
        Visit::factory()->count(3)->create();

        $this->actingAs($user)
            ->get(route('dashboards.reception'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('dashboards/reception')
                ->where('period', 'daily')
                ->has('stats')
                ->has('patientCounts')
                ->has('revenue')
                ->has('revenueBreakdown')
                ->has('topDoctor')
                ->has('topMedicine')
                ->has('charts')
                ->has('pendingPayments'));
    }

    public function test_reception_dashboard_accepts_period_parameter(): void
    {
        $user = User::factory()->receptionist()->create();

        foreach (['daily', 'weekly', 'monthly'] as $period) {
            $this->actingAs($user)
                ->get(route('dashboards.reception', ['period' => $period]))
                ->assertOk()
                ->assertInertia(fn ($page) => $page
                    ->component('dashboards/reception')
                    ->where('period', $period)
                    ->has('charts'));
        }
    }

    public function test_reception_dashboard_defaults_to_daily_for_invalid_period(): void
    {
        $user = User::factory()->receptionist()->create();

        $this->actingAs($user)
            ->get(route('dashboards.reception', ['period' => 'yearly']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('dashboards/reception')
                ->where('period', 'daily'));
    }

    public function test_reception_dashboard_charts_aggregate_data_for_period(): void
    {
        $user = User::factory()->receptionist()->create();

        Patient::factory()->count(2)->create(['created_at' => now()]);
        Visit::factory()->count(3)->create([
            'created_at' => now(),
            'checked_in_at' => now(),
        ]);
        InvoiceItem::factory()->create([
            'created_at' => now(),
            'total_price' => 150.00,
        ]);

        $this->actingAs($user)
            ->get(route('dashboards.reception', ['period' => 'daily']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('dashboards/reception')
                ->where('period', 'daily')
                ->has('charts.labels')
                ->has('charts.patients')
                ->has('charts.visits')
                ->has('charts.revenue')
                ->where(
                    'charts.patients',
                    fn ($patients) => $patients->sum() >= 2
                )
                ->where(
                    'charts.visits',
                    fn ($visits) => $visits->sum() >= 3
                )
                ->where(
                    'charts.revenue',
                    fn ($revenue) => $revenue->sum() >= 150.0
                ));
    }
}
