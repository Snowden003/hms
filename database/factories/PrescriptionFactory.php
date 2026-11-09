<?php

namespace Database\Factories;

use App\Models\Prescription;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Prescription>
 */
class PrescriptionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'visit_id' => Visit::factory(),
            'doctor_id' => User::factory()->doctor(),
            'diagnosis' => fake()->sentence(),
            'instructions' => fake()->optional()->paragraph(),
            'status' => fake()->randomElement(['pending', 'sent', 'dispensed']),
            'sent_to_pharmacy_at' => fake()->optional()->dateTimeThisMonth(),
            'dispensed_at' => fake()->optional()->dateTimeThisMonth(),
        ];
    }
}
