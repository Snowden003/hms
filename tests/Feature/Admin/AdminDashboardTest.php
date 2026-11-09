<?php

namespace Tests\Feature\Admin;

use App\Models\Patient;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_admin_dashboard(): void
    {
        $admin = User::factory()->admin()->create();
        $doctor = User::factory()->doctor()->create();
        $patient = Patient::factory()->create();

        Visit::factory()->create([
            'patient_id' => $patient->id,
            'doctor_id' => $doctor->id,
            'status' => 'waiting',
        ]);

        $response = $this->actingAs($admin)
            ->get(route('dashboards.admin'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('dashboards/admin')
            ->has('period')
            ->has('systemStats')
            ->has('periodStats')
            ->has('financialOverview')
            ->has('departmentActivity')
            ->has('staffSummary')
            ->has('inventoryAlerts')
        );
    }

    public function test_non_admin_cannot_access_admin_dashboard(): void
    {
        $receptionist = User::factory()->receptionist()->create();

        $response = $this->actingAs($receptionist)
            ->get(route('dashboards.admin'));

        $response->assertRedirect($receptionist->dashboardRoute());
    }

    public function test_admin_dashboard_supports_period_filtering(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)
            ->get(route('dashboards.admin', ['period' => 'weekly']));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('period', 'weekly')
        );
    }
}
