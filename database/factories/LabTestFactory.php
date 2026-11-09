<?php

namespace Database\Factories;

use App\Models\LabTest;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<LabTest>
 */
class LabTestFactory extends Factory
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
            'name' => fake()->randomElement(['CBC', 'Blood Glucose', 'Lipid Profile', 'Liver Function', 'Urine Analysis']),
            'notes' => fake()->optional()->sentence(),
            'status' => fake()->randomElement(['pending', 'in-progress', 'completed']),
            'priority' => fake()->randomElement(['normal', 'urgent']),
            'sample_collected_at' => fake()->optional()->dateTimeThisMonth(),
            'completed_at' => fake()->optional()->dateTimeThisMonth(),
        ];
    }
}
