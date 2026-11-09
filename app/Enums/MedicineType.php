<?php

namespace App\Enums;

enum MedicineType: string
{
    case Ampoule = 'ampoule';
    case Pill = 'pill';
    case Syrup = 'syrup';
    case Spray = 'spray';
    case Capsule = 'capsule';
    case Tablet = 'tablet';
    case Injection = 'injection';
    case Cream = 'cream';
    case Drop = 'drop';
    case Powder = 'powder';
    case Gel = 'gel';
    case Inhaler = 'inhaler';
    case Suppository = 'suppository';
    case Other = 'other';

    /**
     * Get the human-readable label for the medicine type.
     */
    public function label(): string
    {
        return match ($this) {
            self::Ampoule => 'Ampoule',
            self::Pill => 'Pill',
            self::Syrup => 'Syrup',
            self::Spray => 'Spray',
            self::Capsule => 'Capsule',
            self::Tablet => 'Tablet',
            self::Injection => 'Injection',
            self::Cream => 'Cream',
            self::Drop => 'Drop',
            self::Powder => 'Powder',
            self::Gel => 'Gel',
            self::Inhaler => 'Inhaler',
            self::Suppository => 'Suppository',
            self::Other => 'Other',
        };
    }
}
