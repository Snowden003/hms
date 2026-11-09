<?php

namespace Database\Factories;

use App\Models\Supplier;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Supplier>
 */
class SupplierFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->company().' Pharmaceuticals',
            'company_name' => fake()->company(),
            'contact_person' => fake()->name(),
            'email' => fake()->safeEmail(),
            'phone' => fake()->phoneNumber(),
            'address' => fake()->address(),
            'tax_number' => 'TAX-'.fake()->numerify('#####'),
            'payment_terms' => fake()->randomElement(['Immediate', 'Net 15', 'Net 30', 'Net 60']),
            'notes' => fake()->sentence(),
            'is_active' => true,
        ];
    }
}
