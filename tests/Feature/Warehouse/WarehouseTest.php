<?php

namespace Tests\Feature\Warehouse;

use App\Models\Medicine;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WarehouseTest extends TestCase
{
    use RefreshDatabase;

    public function test_pharmacist_can_view_warehouse_overview(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        Medicine::factory()->count(3)->create(['stock_quantity' => 50]);

        $this->actingAs($pharmacist)
            ->get(route('warehouse.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('warehouse/index')
                ->has('medicines')
                ->has('summary')
                ->has('types'));
    }

    public function test_doctor_cannot_view_warehouse(): void
    {
        $doctor = User::factory()->doctor()->create();

        $this->actingAs($doctor)
            ->get(route('warehouse.index'))
            ->assertRedirect($doctor->dashboardRoute());
    }

    public function test_receptionist_cannot_view_warehouse(): void
    {
        $receptionist = User::factory()->receptionist()->create();

        $this->actingAs($receptionist)
            ->get(route('warehouse.index'))
            ->assertRedirect($receptionist->dashboardRoute());
    }

    public function test_warehouse_summary_includes_totals(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        Medicine::factory()->create([
            'stock_quantity' => 10,
            'purchase_price' => 5.00,
            'sale_price' => 8.00,
            'reorder_level' => 5,
        ]);
        Medicine::factory()->create([
            'stock_quantity' => 20,
            'purchase_price' => 2.00,
            'sale_price' => 3.00,
            'reorder_level' => 30,
        ]);

        $this->actingAs($pharmacist)
            ->get(route('warehouse.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('warehouse/index')
                ->where('summary.total_medicines', 2)
                ->where('summary.total_units', 30)
                ->where('summary.total_purchase_value', 90)
                ->where('summary.total_sale_value', 140)
                ->where('summary.low_stock_count', 1));
    }

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get(route('warehouse.index'))
            ->assertRedirect(route('login'));
    }
}
