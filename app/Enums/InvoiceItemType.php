<?php

namespace App\Enums;

enum InvoiceItemType: string
{
    case Visit = 'visit';
    case Pharmacy = 'pharmacy';
    case Lab = 'lab';

    /**
     * Get the human-readable label for the invoice item type.
     */
    public function label(): string
    {
        return match ($this) {
            self::Visit => 'Doctor Visit',
            self::Pharmacy => 'Pharmacy',
            self::Lab => 'Laboratory',
        };
    }
}
