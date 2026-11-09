<?php

namespace Tests\Feature\Auth;

use App\Models\Prescription;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoleBasedAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_receptionist_can_access_reception_resources(): void
    {
        $user = User::factory()->receptionist()->create();

        $this->actingAs($user)
            ->get(route('patients.index'))
            ->assertOk();

        $this->actingAs($user)
            ->get(route('visits.index'))
            ->assertOk();

        $this->actingAs($user)
            ->get(route('invoices.index'))
            ->assertOk();
    }

    public function test_receptionist_can_access_prescriptions_index_and_show(): void
    {
        $user = User::factory()->receptionist()->create();
        $prescription = Prescription::factory()->create();

        $this->actingAs($user)
            ->get(route('prescriptions.index'))
            ->assertOk();

        $this->actingAs($user)
            ->get(route('prescriptions.show', $prescription))
            ->assertOk();
    }

    public function test_receptionist_cannot_create_or_store_prescriptions(): void
    {
        $user = User::factory()->receptionist()->create();

        $this->actingAs($user)
            ->get(route('prescriptions.create'))
            ->assertRedirect($user->dashboardRoute());

        $this->actingAs($user)
            ->post(route('prescriptions.store'))
            ->assertRedirect($user->dashboardRoute());
    }

    public function test_receptionist_cannot_manage_lab_tests(): void
    {
        $user = User::factory()->receptionist()->create();

        $this->actingAs($user)
            ->get(route('lab-tests.create'))
            ->assertRedirect($user->dashboardRoute());
    }

    public function test_doctor_can_access_prescription_and_lab_test_resources(): void
    {
        $user = User::factory()->doctor()->create();

        $this->actingAs($user)
            ->get(route('prescriptions.index'))
            ->assertOk();

        $this->actingAs($user)
            ->get(route('lab-tests.index'))
            ->assertOk();
    }

    public function test_doctor_cannot_access_reception_only_resources(): void
    {
        $user = User::factory()->doctor()->create();

        $this->actingAs($user)
            ->get(route('patients.index'))
            ->assertRedirect($user->dashboardRoute());

        $this->actingAs($user)
            ->get(route('invoices.index'))
            ->assertRedirect($user->dashboardRoute());
    }

    public function test_pharmacist_can_access_prescriptions_but_not_lab_tests(): void
    {
        $user = User::factory()->pharmacist()->create();

        $this->actingAs($user)
            ->get(route('prescriptions.index'))
            ->assertOk();

        $this->actingAs($user)
            ->get(route('lab-tests.index'))
            ->assertRedirect($user->dashboardRoute());
    }

    public function test_lab_technician_can_access_lab_tests_but_not_prescriptions(): void
    {
        $user = User::factory()->labTechnician()->create();

        $this->actingAs($user)
            ->get(route('lab-tests.index'))
            ->assertOk();

        $this->actingAs($user)
            ->get(route('prescriptions.index'))
            ->assertRedirect($user->dashboardRoute());
    }

    public function test_admin_can_access_all_resources(): void
    {
        $user = User::factory()->admin()->create();

        $this->actingAs($user)
            ->get(route('patients.index'))
            ->assertOk();

        $this->actingAs($user)
            ->get(route('visits.index'))
            ->assertOk();

        $this->actingAs($user)
            ->get(route('invoices.index'))
            ->assertOk();

        $this->actingAs($user)
            ->get(route('prescriptions.index'))
            ->assertOk();

        $this->actingAs($user)
            ->get(route('lab-tests.index'))
            ->assertOk();
    }
}
