<?php

namespace App\Enums;

enum UserRole: string
{
    case Admin = 'admin';
    case Receptionist = 'receptionist';
    case Doctor = 'doctor';
    case Pharmacist = 'pharmacist';
    case LabTechnician = 'lab_technician';

    /**
     * Get the human-readable label for the role.
     */
    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Admin',
            self::Receptionist => 'Receptionist',
            self::Doctor => 'Doctor',
            self::Pharmacist => 'Pharmacist',
            self::LabTechnician => 'Lab Technician',
        };
    }
}
