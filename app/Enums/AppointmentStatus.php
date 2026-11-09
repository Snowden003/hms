<?php

namespace App\Enums;

enum AppointmentStatus: string
{
    case Scheduled = 'scheduled';
    case Confirmed = 'confirmed';
    case Arrived = 'arrived';
    case InConsultation = 'in_consultation';
    case Completed = 'completed';
    case Cancelled = 'cancelled';
    case NoShow = 'no_show';

    /**
     * Get the human-readable label for the status.
     */
    public function label(): string
    {
        return match ($this) {
            self::Scheduled => 'Scheduled',
            self::Confirmed => 'Confirmed',
            self::Arrived => 'Arrived / Checked In',
            self::InConsultation => 'In Consultation',
            self::Completed => 'Completed',
            self::Cancelled => 'Cancelled',
            self::NoShow => 'No Show',
        };
    }

    /**
     * Get color variant token for badges.
     */
    public function badgeVariant(): string
    {
        return match ($this) {
            self::Scheduled => 'secondary',
            self::Confirmed => 'default',
            self::Arrived => 'outline',
            self::InConsultation => 'warning',
            self::Completed => 'success',
            self::Cancelled => 'destructive',
            self::NoShow => 'secondary',
        };
    }
}
