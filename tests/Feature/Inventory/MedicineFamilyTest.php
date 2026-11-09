<?php

namespace Tests\Feature\Inventory;

use App\Enums\UserRole;
use App\Models\MedicineFamily;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MedicineFamilyTest extends TestCase
{
    use RefreshDatabase;

    public function test_pharmacist_can_view_medicine_families_index(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        MedicineFamily::factory()->count(3)->create();

        $this->actingAs($pharmacist)
            ->get(route('medicine-families.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('medicine-families/index')
                ->has('families'));
    }

    public function test_doctor_cannot_view_medicine_families(): void
    {
        $doctor = User::factory()->doctor()->create();

        $this->actingAs($doctor)
            ->get(route('medicine-families.index'))
            ->assertRedirect($doctor->dashboardRoute());
    }

    public function test_pharmacist_can_create_a_medicine_family(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();

        $this->actingAs($pharmacist)
            ->post(route('medicine-families.store'), [
                'name' => 'Ceftriaxone',
            ])
            ->assertRedirect(route('medicine-families.index'));

        $this->assertDatabaseHas('medicine_families', [
            'name' => 'Ceftriaxone',
        ]);
    }

    public function test_pharmacist_can_update_a_medicine_family(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $family = MedicineFamily::factory()->create();

        $this->actingAs($pharmacist)
            ->put(route('medicine-families.update', $family), [
                'name' => 'Paracetamol',
            ])
            ->assertRedirect(route('medicine-families.index'));

        $this->assertDatabaseHas('medicine_families', [
            'id' => $family->id,
            'name' => 'Paracetamol',
        ]);
    }

    public function test_pharmacist_can_delete_a_medicine_family(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $family = MedicineFamily::factory()->create();

        $this->actingAs($pharmacist)
            ->delete(route('medicine-families.destroy', $family))
            ->assertRedirect(route('medicine-families.index'));

        $this->assertDatabaseMissing('medicine_families', [
            'id' => $family->id,
        ]);
    }

    public function test_pharmacist_can_search_medicine_families(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        MedicineFamily::factory()->create(['name' => 'Paracetamol']);
        MedicineFamily::factory()->create(['name' => 'Ibuprofen']);
        MedicineFamily::factory()->create(['name' => 'Amoxicillin']);

        $response = $this->actingAs($pharmacist)
            ->get(route('medicine-families.index', ['search' => 'Para']));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('medicine-families/index')
            ->has('families.data', 1)
            ->where('filters.search', 'Para'));
    }

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get(route('medicine-families.index'))
            ->assertRedirect(route('login'));
    }
}
