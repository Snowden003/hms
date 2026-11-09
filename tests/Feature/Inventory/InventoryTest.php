<?php

namespace Tests\Feature\Inventory;

use App\Enums\MedicineType;
use App\Enums\UserRole;
use App\Models\Medicine;
use App\Models\MedicineFamily;
use App\Models\MedicinePurchase;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class InventoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_pharmacist_can_view_inventory_index(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $medicine = Medicine::factory()->create();

        $this->actingAs($pharmacist)
            ->get(route('inventory.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('inventory/index')
                ->has('medicines')
                ->has('types')
                ->has('filters'));
    }

    public function test_doctor_cannot_view_inventory(): void
    {
        $doctor = User::factory()->doctor()->create();

        $this->actingAs($doctor)
            ->get(route('inventory.index'))
            ->assertRedirect($doctor->dashboardRoute());
    }

    public function test_receptionist_cannot_view_inventory(): void
    {
        $receptionist = User::factory()->receptionist()->create();

        $this->actingAs($receptionist)
            ->get(route('inventory.index'))
            ->assertRedirect($receptionist->dashboardRoute());
    }

    public function test_pharmacist_can_create_a_medicine(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $family = MedicineFamily::factory()->create();

        $this->actingAs($pharmacist)
            ->post(route('inventory.store'), [
                'name' => 'Amoxicillin',
                'code' => 'AMX-500',
                'category' => 'Antibiotic',
                'medicine_family_id' => $family->id,
                'type' => MedicineType::Capsule->value,
                'company' => 'Test Pharma',
                'dosage' => '500mg',
                'unit' => 'box',
                'stock_quantity' => 0,
                'reorder_level' => 20,
                'purchase_price' => 50.00,
                'sale_price' => 75.00,
                'purchase_quantity' => 100,
            ])
            ->assertRedirect(route('inventory.index'));

        /** @var Medicine $medicine */
        $medicine = Medicine::query()->where('code', 'AMX-500')->firstOrFail();

        $this->assertEquals($family->id, $medicine->medicine_family_id);
        $this->assertDatabaseHas('medicines', [
            'name' => 'Amoxicillin',
            'code' => 'AMX-500',
            'type' => MedicineType::Capsule->value,
            'company' => 'Test Pharma',
            'dosage' => '500mg',
            'purchase_price' => 50.00,
            'sale_price' => 75.00,
            'unit_price' => 75.00,
            'stock_quantity' => 100,
        ]);

        $this->assertDatabaseHas('medicine_purchases', [
            'medicine_id' => $medicine->id,
            'quantity' => 100.00,
            'unit_price' => 50.00,
            'total_price' => 5000.00,
            'supplier' => 'Test Pharma',
        ]);
    }

    public function test_pharmacist_can_update_a_medicine(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $family = MedicineFamily::factory()->create();
        $medicine = Medicine::factory()->create([
            'type' => MedicineType::Syrup->value,
            'purchase_price' => 10.00,
            'sale_price' => 15.00,
            'unit_price' => 15.00,
        ]);

        $this->actingAs($pharmacist)
            ->put(route('inventory.update', $medicine), [
                'name' => 'Updated Name',
                'code' => $medicine->code,
                'category' => $medicine->category,
                'medicine_family_id' => $family->id,
                'type' => MedicineType::Tablet->value,
                'company' => 'Updated Company',
                'dosage' => '250mg',
                'unit' => $medicine->unit,
                'stock_quantity' => $medicine->stock_quantity,
                'reorder_level' => $medicine->reorder_level,
                'purchase_price' => 20.00,
                'sale_price' => 30.00,
            ])
            ->assertRedirect(route('inventory.index'));

        $this->assertDatabaseHas('medicines', [
            'id' => $medicine->id,
            'name' => 'Updated Name',
            'medicine_family_id' => $family->id,
            'type' => MedicineType::Tablet->value,
            'company' => 'Updated Company',
            'dosage' => '250mg',
            'purchase_price' => 20.00,
            'sale_price' => 30.00,
            'unit_price' => 30.00,
        ]);
    }

    public function test_pharmacist_can_delete_a_medicine(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $medicine = Medicine::factory()->create();

        $this->actingAs($pharmacist)
            ->delete(route('inventory.destroy', $medicine))
            ->assertRedirect(route('inventory.index'));

        $this->assertDatabaseMissing('medicines', [
            'id' => $medicine->id,
        ]);
    }

    public function test_inventory_index_can_be_filtered_by_type(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        Medicine::factory()->count(3)->create([
            'type' => MedicineType::Syrup->value,
        ]);
        Medicine::factory()->count(2)->create([
            'type' => MedicineType::Ampoule->value,
        ]);

        $this->actingAs($pharmacist)
            ->get(route('inventory.index', ['type' => MedicineType::Syrup->value]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('inventory/index')
                ->has('medicines.data', 3));
    }

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get(route('inventory.index'))
            ->assertRedirect(route('login'));
    }
}
