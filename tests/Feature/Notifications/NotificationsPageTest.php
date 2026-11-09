<?php

namespace Tests\Feature\Notifications;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NotificationsPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_doctor_can_view_notifications_page(): void
    {
        $doctor = User::factory()->doctor()->create();

        $this->actingAs($doctor)
            ->get(route('notifications.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('notifications/index'));
    }

    public function test_lab_technician_can_view_notifications_page(): void
    {
        $labTechnician = User::factory()->labTechnician()->create();

        $this->actingAs($labTechnician)
            ->get(route('notifications.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('notifications/index'));
    }

    public function test_pharmacist_can_view_notifications_page(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();

        $this->actingAs($pharmacist)
            ->get(route('notifications.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('notifications/index'));
    }

    public function test_receptionist_cannot_view_notifications_page(): void
    {
        $receptionist = User::factory()->receptionist()->create();

        $this->actingAs($receptionist)
            ->get(route('notifications.index'))
            ->assertRedirect($receptionist->dashboardRoute());
    }

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get(route('notifications.index'))
            ->assertRedirect(route('login'));
    }
}
