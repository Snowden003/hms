<?php

namespace App\Enums;

enum AppointmentType: string
{
    case Consultation = 'consultation';
    case FollowUp = 'follow_up';
    case RoutineCheckup = 'routine_checkup';
    case Emergency = 'emergency';

    /**
     * Get the human-readable label for the appointment type.
     */
    public function label(): string
    {
        return match ($this) {
            self::Consultation => 'Initial Consultation',
            self::FollowUp => 'Follow Up',
            self::RoutineCheckup => 'Routine Checkup',
            self::Emergency => 'Emergency',
        };
    }
}
