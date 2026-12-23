<?php

namespace Tests\Feature\Auth;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_receptionist_can_access_reception_dashboard(): void
    {
        $user = User::factory()->receptionist()->create();

        $this->actingAs($user)
            ->get(route('dashboards.reception'))
            ->assertOk();
    }

    public function test_doctor_cannot_access_reception_dashboard(): void
    {
        $user = User::factory()->doctor()->create();

        $this->actingAs($user)
            ->get(route('dashboards.reception'))
            ->assertRedirect(route('dashboards.doctor'));
    }

    public function test_pharmacist_can_access_pharmacy_dashboard(): void
    {
        $user = User::factory()->pharmacist()->create();

        $this->actingAs($user)
            ->get(route('dashboards.pharmacy'))
            ->assertOk();
    }

    public function test_pharmacist_can_access_ai_agent_page(): void
    {
        $user = User::factory()->pharmacist()->create();

        $this->actingAs($user)
            ->get(route('dashboards.ai-agent'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('ai-agent/index'));
    }

    public function test_lab_technician_can_access_laboratory_dashboard(): void
    {
        $user = User::factory()->labTechnician()->create();

        $this->actingAs($user)
            ->get(route('dashboards.laboratory'))
            ->assertOk();
    }

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get(route('dashboards.reception'))
            ->assertRedirect(route('login'));
    }

    public function test_receptionist_can_register_a_doctor(): void
    {
        $receptionist = User::factory()->receptionist()->create();

        $this->actingAs($receptionist)
            ->post(route('dashboards.doctors.store'), [
                'name' => 'Dr. Sarah Connor',
                'specialty' => 'neurology',
                'shift' => 'morning',
                'phone' => '0700111222',
                'consultation_fee' => 800,
                'email' => 'sarah.connor@hospital.local',
            ])
            ->assertRedirect(route('dashboards.doctors'));

        $this->assertDatabaseHas('users', [
            'name' => 'Dr. Sarah Connor',
            'specialty' => 'neurology',
            'email' => 'sarah.connor@hospital.local',
            'role' => UserRole::Doctor->value,
        ]);
    }

    public function test_doctor_cannot_register_another_doctor(): void
    {
        $doctor = User::factory()->doctor()->create();

        $this->actingAs($doctor)
            ->post(route('dashboards.doctors.store'), [
                'name' => 'Dr. Fake',
            ])
            ->assertRedirect(route('dashboards.doctor'));
    }
}
