<?php

namespace Database\Factories;

use App\Models\Invoice;
use App\Models\Patient;
use App\Models\Visit;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Invoice>
 */
class InvoiceFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $total = fake()->randomFloat(2, 10, 500);

        return [
            'patient_id' => Patient::factory(),
            'visit_id' => fake()->optional()->passthrough(fn () => Visit::factory()->create()->id),
            'invoice_number' => fake()->unique()->bothify('INV-########'),
            'total_amount' => $total,
            'paid_amount' => fake()->randomElement([0, $total, $total / 2]),
            'status' => fake()->randomElement(['pending', 'paid', 'partial']),
            'paid_at' => fake()->optional()->dateTimeThisMonth(),
        ];
    }
}
