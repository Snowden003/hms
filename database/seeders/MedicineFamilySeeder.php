<?php

namespace Database\Seeders;

use App\Models\MedicineFamily;
use Illuminate\Database\Seeder;

class MedicineFamilySeeder extends Seeder
{
    /**
     * Seed common medicine families.
     */
    public function run(): void
    {
        $families = [
            'Acetaminophen',
            'Amoxicillin',
            'Amlodipine',
            'Atorvastatin',
            'Azithromycin',
            'Ceftriaxone',
            'Ciprofloxacin',
            'Diclofenac',
            'Ibuprofen',
            'Insulin',
            'Losartan',
            'Metformin',
            'Omeprazole',
            'Pantoprazole',
            'Paracetamol',
            'Salbutamol',
        ];

        foreach ($families as $family) {
            MedicineFamily::firstOrCreate(['name' => $family]);
        }
    }
}
