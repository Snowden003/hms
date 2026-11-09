<?php

namespace Database\Factories;

use App\Enums\InvoiceItemType;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<InvoiceItem>
 */
class InvoiceItemFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $quantity = fake()->numberBetween(1, 5);
        $unitPrice = fake()->randomFloat(2, 5, 100);

        /** @var InvoiceItemType $type */
        $type = fake()->randomElement(InvoiceItemType::cases());

        $descriptions = match ($type) {
            InvoiceItemType::Visit => ['Doctor Consultation', 'Follow-up Visit', 'Specialist Visit', 'General Checkup'],
            InvoiceItemType::Pharmacy => ['Paracetamol Tablets', 'Amoxicillin Capsules', 'Cough Syrup', 'Vitamin D Supplement', 'Antibiotic Cream'],
            InvoiceItemType::Lab => ['Blood Test', 'Urine Analysis', 'X-Ray', 'Ultrasound', 'CBC Test'],
        };

        return [
            'invoice_id' => Invoice::factory(),
            'description' => fake()->randomElement($descriptions),
            'type' => $type,
            'quantity' => $quantity,
            'unit_price' => $unitPrice,
            'total_price' => $quantity * $unitPrice,
            'billable_id' => null,
            'billable_type' => null,
        ];
    }
}
