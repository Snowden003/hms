<?php

namespace Database\Factories;

use App\Models\Medicine;
use App\Models\Prescription;
use App\Models\PrescriptionItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PrescriptionItem>
 */
class PrescriptionItemFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'prescription_id' => Prescription::factory(),
            'medicine_id' => Medicine::factory(),
            'quantity' => fake()->randomFloat(2, 1, 10),
            'dosage' => fake()->randomElement(['250mg', '500mg', '1g']),
            'duration' => fake()->randomElement(['3 days', '5 days', '7 days', '10 days']),
            'instructions' => fake()->optional()->sentence(),
        ];
    }
}
