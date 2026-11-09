<?php

namespace App\Enums;

enum DoctorSpecialty: string
{
    case GeneralPractice = 'general_practice';
    case Cardiology = 'cardiology';
    case Dermatology = 'dermatology';
    case Endocrinology = 'endocrinology';
    case Gastroenterology = 'gastroenterology';
    case Gynecology = 'gynecology';
    case Neurology = 'neurology';
    case Oncology = 'oncology';
    case Ophthalmology = 'ophthalmology';
    case Orthopedics = 'orthopedics';
    case Pediatrics = 'pediatrics';
    case Psychiatry = 'psychiatry';
    case Pulmonology = 'pulmonology';
    case Radiology = 'radiology';
    case Surgery = 'surgery';
    case Urology = 'urology';
    case InternalMedicine = 'internal_medicine';
    case EmergencyMedicine = 'emergency_medicine';
    case Anesthesiology = 'anesthesiology';
    case ENT = 'ent';

    public function label(): string
    {
        return match ($this) {
            self::GeneralPractice => 'General Practice',
            self::Cardiology => 'Cardiology',
            self::Dermatology => 'Dermatology',
            self::Endocrinology => 'Endocrinology',
            self::Gastroenterology => 'Gastroenterology',
            self::Gynecology => 'Gynecology',
            self::Neurology => 'Neurology',
            self::Oncology => 'Oncology',
            self::Ophthalmology => 'Ophthalmology',
            self::Orthopedics => 'Orthopedics',
            self::Pediatrics => 'Pediatrics',
            self::Psychiatry => 'Psychiatry',
            self::Pulmonology => 'Pulmonology',
            self::Radiology => 'Radiology',
            self::Surgery => 'Surgery',
            self::Urology => 'Urology',
            self::InternalMedicine => 'Internal Medicine',
            self::EmergencyMedicine => 'Emergency Medicine',
            self::Anesthesiology => 'Anesthesiology',
            self::ENT => 'ENT (Ear, Nose & Throat)',
        };
    }
}
