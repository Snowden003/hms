<?php

namespace Database\Factories;

use App\Models\Supplier;
use App\Models\SupplierPayment;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SupplierPayment>
 */
class SupplierPaymentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'supplier_id' => Supplier::factory(),
            'medicine_purchase_id' => null,
            'amount' => fake()->randomFloat(2, 50, 2000),
            'payment_method' => fake()->randomElement(['cash', 'bank_transfer', 'cheque']),
            'reference_number' => 'REF-'.fake()->numerify('#####'),
            'paid_at' => now(),
            'notes' => fake()->optional()->sentence(),
            'recorded_by' => User::factory(),
        ];
    }
}
