<?php

namespace Tests\Feature\Reception;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PharmacyManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_receptionist_can_view_pharmacy_management_page(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        User::factory()->pharmacist()->count(2)->create();

        $this->actingAs($receptionist)
            ->get(route('dashboards.pharmacy-management'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('dashboards/pharmacy-management')
                ->has('pharmacists')
                ->has('nextUserId'));
    }

    public function test_receptionist_can_create_a_pharmacist_account(): void
    {
        $receptionist = User::factory()->receptionist()->create();

        $this->actingAs($receptionist)
            ->post(route('dashboards.pharmacy-management.store'), [
                'name' => 'Pharma',
                'last_name' => 'One',
                'username' => 'pharma.one',
                'email' => 'pharma1@example.com',
                'phone' => '0700000001',
                'password' => 'securePass123',
            ])
            ->assertRedirect(route('dashboards.pharmacy-management'));

        $this->assertDatabaseHas('users', [
            'name' => 'Pharma',
            'last_name' => 'One',
            'username' => 'pharma.one',
            'email' => 'pharma1@example.com',
            'phone' => '0700000001',
            'role' => 'pharmacist',
        ]);
    }

    public function test_receptionist_can_update_a_pharmacist_account(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $pharmacist = User::factory()->pharmacist()->create();

        $this->actingAs($receptionist)
            ->put(route('dashboards.pharmacy-management.update', $pharmacist), [
                'name' => 'Updated',
                'last_name' => 'Name',
                'username' => 'updated.name',
                'email' => $pharmacist->email,
                'phone' => '0700000002',
            ])
            ->assertRedirect(route('dashboards.pharmacy-management'));

        $this->assertDatabaseHas('users', [
            'id' => $pharmacist->id,
            'name' => 'Updated',
            'last_name' => 'Name',
            'username' => 'updated.name',
            'phone' => '0700000002',
        ]);
    }

    public function test_receptionist_can_delete_a_pharmacist_account(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $pharmacist = User::factory()->pharmacist()->create();

        $this->actingAs($receptionist)
            ->delete(route('dashboards.pharmacy-management.destroy', $pharmacist))
            ->assertRedirect(route('dashboards.pharmacy-management'));

        $this->assertDatabaseMissing('users', [
            'id' => $pharmacist->id,
        ]);
    }

    public function test_pharmacist_cannot_access_pharmacy_management_page(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();

        $this->actingAs($pharmacist)
            ->get(route('dashboards.pharmacy-management'))
            ->assertRedirect(route('dashboards.pharmacy'));
    }

    public function test_pharmacy_dashboard_loads_enhanced_stats(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();

        $this->actingAs($pharmacist)
            ->get(route('dashboards.pharmacy'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('dashboards/pharmacy')
                ->has('period')
                ->has('stats')
                ->has('totals')
                ->has('topMedicine')
                ->has('inventoryValue')
                ->has('lowStockMedicines')
                ->has('prescriptionQueue')
                ->has('charts'));
    }
}
