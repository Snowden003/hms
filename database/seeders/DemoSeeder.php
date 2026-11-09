<?php

namespace Database\Seeders;

use App\Enums\InvoiceItemType;
use App\Enums\UserRole;
use App\Models\Invoice;
use App\Models\Medicine;
use App\Models\MedicinePurchase;
use App\Models\Patient;
use App\Models\Prescription;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Database\Seeder;

class DemoSeeder extends Seeder
{
    /**
     * Seed demo HMS data.
     */
    public function run(): void
    {
        $receptionist = User::factory()->receptionist()->create([
            'name' => 'Reception User',
            'email' => 'reception@example.com',
        ]);

        $doctor = User::factory()->doctor()->create([
            'name' => 'Doctor User',
            'email' => 'doctor@example.com',
        ]);

        $pharmacist = User::factory()->pharmacist()->create([
            'name' => 'Pharmacy User',
            'email' => 'pharmacy@example.com',
        ]);

        $labTechnician = User::factory()->labTechnician()->create([
            'name' => 'Lab User',
            'email' => 'lab@example.com',
        ]);

        $this->call(MedicineSeeder::class);

        $medicines = Medicine::all();

        foreach ($medicines as $medicine) {
            $quantity = rand(50, 500);
            MedicinePurchase::create([
                'medicine_id' => $medicine->id,
                'quantity' => $quantity,
                'unit_price' => (float) $medicine->unit_price,
                'total_price' => round($quantity * (float) $medicine->unit_price, 2),
                'supplier' => fake()->optional()->company(),
                'purchased_at' => fake()->dateTimeBetween('-3 months', 'now'),
            ]);
        }

        $patients = Patient::factory()->count(10)->create();

        foreach ($patients as $index => $patient) {
            $visit = Visit::factory()->create([
                'patient_id' => $patient->id,
                'doctor_id' => $doctor->id,
                'status' => 'in-progress',
                'complaint' => fake()->sentence(),
            ]);

            $shouldDispense = $index < 7;

            $prescription = Prescription::factory()->create([
                'visit_id' => $visit->id,
                'doctor_id' => $doctor->id,
                'status' => $shouldDispense ? 'dispensed' : 'sent',
                'sent_to_pharmacy_at' => now(),
                'dispensed_at' => $shouldDispense ? now() : null,
                'dispensed_by' => $shouldDispense ? $pharmacist->id : null,
            ]);

            $selectedMedicines = Medicine::inRandomOrder()->limit(rand(1, 3))->get();
            foreach ($selectedMedicines as $medicine) {
                $quantity = rand(1, 5);
                $prescription->items()->create([
                    'medicine_id' => $medicine->id,
                    'quantity' => $quantity,
                    'dosage' => '500mg',
                    'frequency' => 'Twice daily',
                    'duration' => '7 days',
                ]);

                if ($shouldDispense) {
                    $medicine->decrement('stock_quantity', $quantity);
                }
            }

            $invoice = Invoice::factory()->create([
                'patient_id' => $patient->id,
                'visit_id' => $visit->id,
                'status' => 'pending',
                'paid_amount' => 0,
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
        }
    }
}
