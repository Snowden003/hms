<?php

namespace Tests\Feature\Purchase;

use App\Models\Medicine;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PurchaseTest extends TestCase
{
    use RefreshDatabase;

    public function test_pharmacist_can_view_purchase_index(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();

        $this->actingAs($pharmacist)
            ->get(route('purchases.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('purchases/index')
                ->has('purchases')
                ->has('filters'));
    }

    public function test_pharmacist_can_view_purchase_create_form(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        Medicine::factory()->create();

        $this->actingAs($pharmacist)
            ->get(route('purchases.create'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('purchases/create')
                ->has('medicines'));
    }

    public function test_pharmacist_can_record_a_purchase_and_update_stock(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $medicine = Medicine::factory()->create([
            'stock_quantity' => 50,
            'purchase_price' => 10.00,
        ]);

        $this->actingAs($pharmacist)
            ->post(route('purchases.store'), [
                'medicine_id' => $medicine->id,
                'quantity' => 20,
                'unit_price' => 10.00,
                'supplier' => 'Test Supplier',
                'purchased_at' => now()->format('Y-m-d H:i:s'),
            ])
            ->assertRedirect(route('purchases.index'));

        $this->assertDatabaseHas('medicine_purchases', [
            'medicine_id' => $medicine->id,
            'quantity' => 20.00,
            'unit_price' => 10.00,
            'total_price' => 200.00,
            'supplier' => 'Test Supplier',
        ]);

        $this->assertDatabaseHas('medicines', [
            'id' => $medicine->id,
            'stock_quantity' => 70,
        ]);
    }

    public function test_doctor_cannot_view_purchases(): void
    {
        $doctor = User::factory()->doctor()->create();

        $this->actingAs($doctor)
            ->get(route('purchases.index'))
            ->assertRedirect($doctor->dashboardRoute());
    }

    public function test_receptionist_cannot_view_purchases(): void
    {
        $receptionist = User::factory()->receptionist()->create();

        $this->actingAs($receptionist)
            ->get(route('purchases.index'))
            ->assertRedirect($receptionist->dashboardRoute());
    }

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get(route('purchases.index'))
            ->assertRedirect(route('login'));
    }
}
