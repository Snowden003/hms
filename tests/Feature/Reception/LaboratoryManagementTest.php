<?php

namespace Tests\Feature\Reception;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class LaboratoryManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_receptionist_can_view_laboratory_management_page(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        User::factory()->labTechnician()->count(2)->create();

        $this->actingAs($receptionist)
            ->get(route('dashboards.laboratory-management'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('dashboards/laboratory-management')
                ->has('technicians', 2)
                ->has('nextUserId'));
    }

    public function test_receptionist_can_create_a_laboratory_account(): void
    {
        $receptionist = User::factory()->receptionist()->create();

        $this->actingAs($receptionist)
            ->post(route('dashboards.laboratory-management.store'), [
                'name' => 'Lab',
                'last_name' => 'Technician',
                'username' => 'lab.tech',
                'email' => 'lab@example.com',
                'phone' => '0700000001',
                'password' => 'securePass123',
            ])
            ->assertRedirect(route('dashboards.laboratory-management'));

        $technician = User::where('username', 'lab.tech')->firstOrFail();

        $this->assertSame('lab_technician', $technician->role->value);
        $this->assertTrue(Hash::check('securePass123', $technician->password));
    }

    public function test_receptionist_can_update_a_laboratory_account_and_password(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $technician = User::factory()->labTechnician()->create();

        $this->actingAs($receptionist)
            ->put(route('dashboards.laboratory-management.update', $technician), [
                'name' => 'Updated',
                'last_name' => 'Technician',
                'username' => 'updated.tech',
                'email' => $technician->email,
                'phone' => '0700000002',
                'password' => 'newSecurePass123',
            ])
            ->assertRedirect(route('dashboards.laboratory-management'));

        $technician->refresh();

        $this->assertSame('updated.tech', $technician->username);
        $this->assertTrue(Hash::check('newSecurePass123', $technician->password));
    }

    public function test_receptionist_can_delete_a_laboratory_account(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $technician = User::factory()->labTechnician()->create();

        $this->actingAs($receptionist)
            ->delete(route('dashboards.laboratory-management.destroy', $technician))
            ->assertRedirect(route('dashboards.laboratory-management'));

        $this->assertDatabaseMissing('users', ['id' => $technician->id]);
    }

    public function test_lab_technician_cannot_access_laboratory_management_page(): void
    {
        $technician = User::factory()->labTechnician()->create();

        $this->actingAs($technician)
            ->get(route('dashboards.laboratory-management'))
            ->assertRedirect(route('dashboards.laboratory'));
    }

    public function test_laboratory_management_cannot_modify_a_non_technician_account(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create();

        $this->actingAs($receptionist)
            ->delete(route('dashboards.laboratory-management.destroy', $doctor))
            ->assertNotFound();
    }
}
