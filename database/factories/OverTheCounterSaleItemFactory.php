<?php

namespace Database\Factories;

use App\Models\Medicine;
use App\Models\OverTheCounterSale;
use App\Models\OverTheCounterSaleItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OverTheCounterSaleItem>
 */
class OverTheCounterSaleItemFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var class-string<OverTheCounterSaleItem>
     */
    protected $model = OverTheCounterSaleItem::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $medicine = Medicine::inRandomOrder()->first() ?? Medicine::factory()->create();
        $quantity = fake()->randomFloat(2, 1, 10);
        $unitPrice = (float) $medicine->unit_price;

        return [
            'over_the_counter_sale_id' => OverTheCounterSale::factory(),
            'medicine_id' => $medicine->id,
            'quantity' => $quantity,
            'unit_price' => $unitPrice,
            'total_price' => $quantity * $unitPrice,
        ];
    }
}
