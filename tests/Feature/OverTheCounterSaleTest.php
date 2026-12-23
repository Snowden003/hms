<?php

namespace Tests\Feature;

use App\Models\Medicine;
use App\Models\OverTheCounterSale;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OverTheCounterSaleTest extends TestCase
{
    use RefreshDatabase;

    public function test_pharmacist_can_view_over_the_counter_sale_index(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        OverTheCounterSale::factory()->count(2)->create();

        $this->actingAs($pharmacist)
            ->get(route('over-the-counter-sales.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('sales/index')
                ->has('sales')
                ->has('filters'));
    }

    public function test_pharmacist_can_view_over_the_counter_sale_create_form(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        Medicine::factory()->create(['stock_quantity' => 10]);

        $this->actingAs($pharmacist)
            ->get(route('over-the-counter-sales.create'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('sales/create')
                ->has('medicines'));
    }

    public function test_pharmacist_can_create_an_over_the_counter_sale(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $medicine = Medicine::factory()->create([
            'stock_quantity' => 100,
            'unit_price' => 50.00,
        ]);

        $this->actingAs($pharmacist)
            ->post(route('over-the-counter-sales.store'), [
                'customer_name' => 'Walk-in Customer',
                'customer_phone' => '0700000000',
                'items' => [
                    [
                        'medicine_id' => $medicine->id,
                        'quantity' => 2,
                    ],
                ],
            ])
            ->assertRedirect(route('over-the-counter-sales.index'));

        $sale = OverTheCounterSale::query()
            ->where('customer_name', 'Walk-in Customer')
            ->firstOrFail();

        $this->assertSame('paid', $sale->status);
        $this->assertEquals(100.00, (float) $sale->total_amount);
        $this->assertNotNull($sale->paid_at);
        $this->assertNotNull($sale->dispensed_at);
        $this->assertSame($pharmacist->id, $sale->dispensed_by);

        $this->assertDatabaseHas('over_the_counter_sales', [
            'id' => $sale->id,
            'customer_name' => 'Walk-in Customer',
            'customer_phone' => '0700000000',
            'status' => 'paid',
            'total_amount' => 100.00,
        ]);

        $this->assertDatabaseHas('over_the_counter_sale_items', [
            'over_the_counter_sale_id' => $sale->id,
            'medicine_id' => $medicine->id,
            'quantity' => 2,
        ]);

        $this->assertSame(98, $medicine->fresh()->stock_quantity);
    }

    public function test_pharmacist_cannot_sell_more_stock_than_is_available(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $medicine = Medicine::factory()->create([
            'stock_quantity' => 3,
            'unit_price' => 10.00,
        ]);

        $this->actingAs($pharmacist)
            ->from(route('over-the-counter-sales.create'))
            ->post(route('over-the-counter-sales.store'), [
                'customer_name' => 'Walk-in Customer',
                'items' => [
                    [
                        'medicine_id' => $medicine->id,
                        'quantity' => 5,
                    ],
                ],
            ])
            ->assertRedirect(route('over-the-counter-sales.create'))
            ->assertSessionHasErrors('items.0.quantity');

        $this->assertDatabaseCount('over_the_counter_sales', 0);
        $this->assertDatabaseCount('over_the_counter_sale_items', 0);
        $this->assertSame(3, $medicine->fresh()->stock_quantity);
    }

    public function test_pharmacist_cannot_dispense_before_payment(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $sale = OverTheCounterSale::factory()->create();

        $this->actingAs($pharmacist)
            ->post(route('over-the-counter-sales.dispense', $sale))
            ->assertRedirect(route('prescriptions.index'));

        $this->assertDatabaseHas('over_the_counter_sales', [
            'id' => $sale->id,
            'status' => 'pending_payment',
        ]);
    }

    public function test_receptionist_can_pay_an_over_the_counter_sale(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $sale = OverTheCounterSale::factory()->create([
            'total_amount' => 100.00,
        ]);

        $this->actingAs($receptionist)
            ->post(route('over-the-counter-sales.pay', $sale), [
                'amount' => 100.00,
            ])
            ->assertRedirect(route('dashboards.reception'));

        $this->assertDatabaseHas('over_the_counter_sales', [
            'id' => $sale->id,
            'status' => 'paid',
        ]);
    }

    public function test_pharmacist_can_dispense_after_payment(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $medicine = Medicine::factory()->create(['stock_quantity' => 100]);
        $sale = OverTheCounterSale::factory()->paid()->create();
        $sale->items()->create([
            'medicine_id' => $medicine->id,
            'quantity' => 5,
            'unit_price' => (float) $medicine->unit_price,
            'total_price' => 5 * (float) $medicine->unit_price,
        ]);

        $this->actingAs($pharmacist)
            ->post(route('over-the-counter-sales.dispense', $sale))
            ->assertRedirect(route('prescriptions.index'));

        $this->assertDatabaseHas('over_the_counter_sales', [
            'id' => $sale->id,
            'status' => 'dispensed',
        ]);

        $this->assertDatabaseHas('medicines', [
            'id' => $medicine->id,
            'stock_quantity' => 95,
        ]);
    }

    public function test_pharmacist_cannot_dispense_an_already_completed_sale(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $medicine = Medicine::factory()->create(['stock_quantity' => 100]);
        $sale = OverTheCounterSale::factory()->paid()->create([
            'dispensed_at' => now(),
        ]);
        $sale->items()->create([
            'medicine_id' => $medicine->id,
            'quantity' => 5,
            'unit_price' => (float) $medicine->unit_price,
            'total_price' => 5 * (float) $medicine->unit_price,
        ]);

        $this->actingAs($pharmacist)
            ->post(route('over-the-counter-sales.dispense', $sale))
            ->assertRedirect(route('prescriptions.index'))
            ->assertSessionHas('error');

        $this->assertSame(100, $medicine->fresh()->stock_quantity);
    }

    public function test_receptionist_can_download_receipt_for_paid_sale(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $sale = OverTheCounterSale::factory()->paid()->create();

        $this->actingAs($receptionist)
            ->get(route('over-the-counter-sales.receipt', $sale))
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');
    }

    public function test_pharmacist_can_delete_an_over_the_counter_sale(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        $medicine = Medicine::factory()->create(['stock_quantity' => 95]);
        $sale = OverTheCounterSale::factory()->paid()->create([
            'dispensed_at' => now(),
        ]);
        $sale->items()->create([
            'medicine_id' => $medicine->id,
            'quantity' => 5,
            'unit_price' => (float) $medicine->unit_price,
            'total_price' => 5 * (float) $medicine->unit_price,
        ]);

        $this->actingAs($pharmacist)
            ->delete(route('over-the-counter-sales.destroy', $sale))
            ->assertRedirect(route('over-the-counter-sales.index'));

        $this->assertDatabaseMissing('over_the_counter_sales', ['id' => $sale->id]);
        $this->assertDatabaseMissing('over_the_counter_sale_items', [
            'over_the_counter_sale_id' => $sale->id,
        ]);
        $this->assertSame(100, $medicine->fresh()->stock_quantity);
    }

    public function test_prescriptions_page_loads_without_over_the_counter_sales_data(): void
    {
        $pharmacist = User::factory()->pharmacist()->create();
        Medicine::factory()->create();

        $this->actingAs($pharmacist)
            ->get(route('prescriptions.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('prescriptions/index')
                ->has('prescriptions')
                ->missing('recentSales')
                ->missing('medicines'));
    }
}
