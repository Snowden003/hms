<?php

namespace Database\Factories;

use App\Enums\VisitType;
use App\Models\Patient;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Visit>
 */
class VisitFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'patient_id' => Patient::factory(),
            'doctor_id' => fake()->optional()->passthrough(fn () => User::factory()->doctor()->create()->id),
            'status' => fake()->randomElement(['waiting', 'in-progress', 'completed', 'cancelled']),
            'service_type' => fake()->randomElement(array_column(VisitType::cases(), 'value')),
            'complaint' => fake()->sentence(),
            'notes' => fake()->optional()->paragraph(),
            'checked_in_at' => fake()->optional()->dateTimeThisMonth(),
            'completed_at' => fake()->optional()->dateTimeThisMonth(),
        ];
    }
}
