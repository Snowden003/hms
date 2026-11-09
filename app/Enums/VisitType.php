<?php

namespace App\Enums;

enum VisitType: string
{
    case Emergency = 'emergency';
    case DoctorVisit = 'doctor_visit';
    case Laboratory = 'laboratory';

    /**
     * Get the human-readable label for the visit type.
     */
    public function label(): string
    {
        return match ($this) {
            self::Emergency => 'Emergency',
            self::DoctorVisit => 'Doctor Visit',
            self::Laboratory => 'Laboratory',
        };
    }
}
