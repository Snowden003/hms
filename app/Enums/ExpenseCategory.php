<?php

namespace App\Enums;

enum ExpenseCategory: string
{
    case Rent = 'rent';
    case Salaries = 'salaries';
    case Utilities = 'utilities';
    case Supplies = 'supplies';
    case Equipment = 'equipment';
    case Maintenance = 'maintenance';
    case Marketing = 'marketing';
    case Transportation = 'transportation';
    case Other = 'other';

    /**
     * Get the human-readable label for the expense category.
     */
    public function label(): string
    {
        return match ($this) {
            self::Rent => 'Rent',
            self::Salaries => 'Salaries',
            self::Utilities => 'Utilities',
            self::Supplies => 'Supplies',
            self::Equipment => 'Equipment',
            self::Maintenance => 'Maintenance',
            self::Marketing => 'Marketing',
            self::Transportation => 'Transportation',
            self::Other => 'Other',
        };
    }
}
