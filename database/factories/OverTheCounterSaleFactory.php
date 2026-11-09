<?php

namespace Database\Factories;

use App\Models\OverTheCounterSale;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OverTheCounterSale>
 */
class OverTheCounterSaleFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var class-string<OverTheCounterSale>
     */
    protected $model = OverTheCounterSale::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'sale_number' => 'OTC-' . now()->format('YmdHis') . '-' . rand(1000, 9999),
            'customer_name' => fake()->name(),
            'customer_phone' => fake()->optional()->phoneNumber(),
            'status' => 'pending_payment',
            'total_amount' => 0,
        ];
    }

    /**
     * Mark the sale as paid.
     */
    public function paid(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'paid',
            'paid_at' => now(),
        ]);
    }
}
