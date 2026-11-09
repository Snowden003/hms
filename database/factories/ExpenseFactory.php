<?php

namespace Database\Factories;

use App\Enums\ExpenseCategory;
use App\Models\Expense;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Expense>
 */
class ExpenseFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'title' => fake()->words(3, true),
            'category' => fake()->randomElement(ExpenseCategory::cases())->value,
            'amount' => fake()->randomFloat(2, 10, 1000),
            'description' => fake()->optional()->sentence(),
            'spent_at' => fake()->dateTimeBetween('-1 year', 'now'),
        ];
    }
}
