<?php

namespace Database\Factories;

use App\Enums\MedicineType;
use App\Models\Medicine;
use App\Models\MedicineFamily;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Medicine>
 */
class MedicineFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $purchasePrice = fake()->randomFloat(2, 1, 80);
        $salePrice = $purchasePrice + fake()->randomFloat(2, 1, 40);

        return [
            'name' => fake()->words(2, true),
            'code' => fake()->unique()->bothify('MED-####'),
            'category' => fake()->randomElement(['Antibiotic', 'Analgesic', 'Vitamin', 'Cardiovascular', 'Antihistamine']),
            'medicine_family_id' => MedicineFamily::factory(),
            'type' => fake()->randomElement(MedicineType::cases())->value,
            'company' => fake()->company(),
            'dosage' => fake()->randomElement(['500mg', '250mg', '5ml', '1g', '10mg']),
            'unit' => fake()->randomElement(['box', 'strip', 'bottle', 'ampule', 'tube']),
            'stock_quantity' => fake()->numberBetween(5, 200),
            'reorder_level' => fake()->numberBetween(5, 20),
            'unit_price' => $salePrice,
            'purchase_price' => $purchasePrice,
            'sale_price' => $salePrice,
        ];
    }
}
