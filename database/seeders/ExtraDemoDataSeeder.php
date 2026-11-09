<?php

namespace Database\Seeders;

use App\Enums\ExpenseCategory;
use App\Enums\InvoiceItemType;
use App\Enums\UserRole;
use App\Models\Expense;
use App\Models\Invoice;
use App\Models\Medicine;
use App\Models\MedicinePurchase;
use App\Models\Patient;
use App\Models\Prescription;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Database\Seeder;

class ExtraDemoDataSeeder extends Seeder
{
    /**
     * Seed extra demo data without touching existing users.
     */
    public function run(): void
    {
        $doctor = User::where('role', UserRole::Doctor->value)->first();
        $receptionist = User::where('role', UserRole::Receptionist->value)->first();

        if ($doctor === null) {
            $this->command?->warn('No doctor user found. Skipping demo data.');

            return;
        }

        if ($receptionist === null) {
            $this->command?->warn('No receptionist user found. Skipping demo data.');

            return;
        }

        $medicines = Medicine::query()->limit(20)->get();

        if ($medicines->isEmpty()) {
            Medicine::factory()->count(20)->create();
            $medicines = Medicine::query()->limit(20)->get();
        }

        $patients = Patient::factory()->count(10)->create();

        foreach ($patients as $index => $patient) {
            $visit = Visit::factory()->create([
                'patient_id' => $patient->id,
                'doctor_id' => $doctor->id,
                'status' => 'completed',
            ]);

            $invoice = Invoice::factory()->create([
                'patient_id' => $patient->id,
                'visit_id' => $visit->id,
                'status' => 'paid',
                'paid_amount' => 0,
                'paid_at' => now(),
            ]);

            $invoice->items()->createMany([
                [
                    'description' => 'Doctor Consultation',
                    'type' => InvoiceItemType::Visit,
                    'quantity' => 1,
                    'unit_price' => 75,
                    'total_price' => 75,
                ],
                [
                    'description' => 'Blood Test',
                    'type' => InvoiceItemType::Lab,
                    'quantity' => 1,
                    'unit_price' => 45,
                    'total_price' => 45,
                ],
                [
                    'description' => 'Prescribed Medicines',
                    'type' => InvoiceItemType::Pharmacy,
                    'quantity' => 1,
                    'unit_price' => 30,
                    'total_price' => 30,
                ],
            ]);

            $invoice->update(['total_amount' => $invoice->items()->sum('total_price')]);
            $invoice->update(['paid_amount' => $invoice->total_amount]);

            if ($index < 7) {
                $prescription = Prescription::factory()->create([
                    'visit_id' => $visit->id,
                    'doctor_id' => $doctor->id,
                    'status' => 'dispensed',
                    'sent_to_pharmacy_at' => now(),
                    'dispensed_at' => now(),
                ]);

                $selectedMedicines = $medicines->random(rand(1, 3));

                foreach ($selectedMedicines as $medicine) {
                    $quantity = rand(1, 5);
                    $prescription->items()->create([
                        'medicine_id' => $medicine->id,
                        'quantity' => $quantity,
                        'dosage' => '500mg',
                        'frequency' => 'Twice daily',
                        'duration' => '7 days',
                    ]);
                }
            }
        }

        foreach ($medicines->random(min(10, $medicines->count())) as $medicine) {
            $quantity = rand(50, 500);
            MedicinePurchase::create([
                'medicine_id' => $medicine->id,
                'quantity' => $quantity,
                'unit_price' => (float) $medicine->purchase_price,
                'total_price' => round($quantity * (float) $medicine->purchase_price, 2),
                'supplier' => fake()->optional()->company(),
                'purchased_at' => fake()->dateTimeBetween('-3 months', 'now'),
            ]);
        }

        foreach (ExpenseCategory::cases() as $category) {
            Expense::factory()->count(rand(1, 3))->create([
                'user_id' => $receptionist->id,
                'category' => $category->value,
                'amount' => fake()->randomFloat(2, 50, 1000),
                'spent_at' => fake()->dateTimeBetween('-3 months', 'now'),
            ]);
        }
    }
}
