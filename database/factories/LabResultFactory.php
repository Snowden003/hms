<?php

namespace Database\Factories;

use App\Models\LabResult;
use App\Models\LabTest;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<LabResult>
 */
class LabResultFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'lab_test_id' => LabTest::factory(),
            'technician_id' => User::factory()->labTechnician(),
            'result' => fake()->paragraph(),
            'remarks' => fake()->optional()->sentence(),
            'reported_at' => fake()->dateTimeThisMonth(),
        ];
    }
}
