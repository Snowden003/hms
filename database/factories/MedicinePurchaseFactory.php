<?php

namespace Database\Factories;

use App\Models\Medicine;
use App\Models\MedicinePurchase;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<MedicinePurchase>
 */
class MedicinePurchaseFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $quantity = fake()->randomFloat(2, 10, 500);
        $unitPrice = fake()->randomFloat(2, 1, 100);
        $totalPrice = round($quantity * $unitPrice, 2);

        return [
            'medicine_id' => Medicine::factory(),
            'supplier_id' => null,
            'quantity' => $quantity,
            'unit_price' => $unitPrice,
            'total_price' => $totalPrice,
            'supplier' => fake()->optional()->company(),
            'payment_status' => 'paid',
            'paid_amount' => $totalPrice,
            'due_date' => null,
            'invoice_reference' => 'INV-'.fake()->numerify('#####'),
            'purchased_at' => fake()->dateTimeBetween('-6 months', 'now'),
        ];
    }
}
