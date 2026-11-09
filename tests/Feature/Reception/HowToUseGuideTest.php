<?php

namespace Tests\Feature\Reception;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HowToUseGuideTest extends TestCase
{
    use RefreshDatabase;

    public function test_receptionist_can_access_how_to_use_guide(): void
    {
        $user = User::factory()->receptionist()->create();

        $this->actingAs($user)
            ->get(route('dashboards.reception.how-to-use'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('dashboards/reception/how-to-use')
            );
    }

    public function test_doctor_cannot_access_how_to_use_guide(): void
    {
        $user = User::factory()->doctor()->create();

        $this->actingAs($user)
            ->get(route('dashboards.reception.how-to-use'))
            ->assertRedirect(route('dashboards.doctor'));
    }

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get(route('dashboards.reception.how-to-use'))
            ->assertRedirect(route('login'));
    }
}
