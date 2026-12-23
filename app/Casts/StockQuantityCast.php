<?php

namespace App\Casts;

use Illuminate\Contracts\Database\Eloquent\CastsAttributes;
use Illuminate\Database\Eloquent\Model;

/**
 * @implements CastsAttributes<int|float, int|float>
 */
class StockQuantityCast implements CastsAttributes
{
    /**
     * Cast the stored stock quantity, preserving whole numbers as int and fractions as float.
     */
    public function get(Model $model, string $key, mixed $value, array $attributes): int|float
    {
        $numeric = round((float) ($value ?? 0), 2);

        if (fmod($numeric, 1.0) === 0.0) {
            return (int) $numeric;
        }

        return $numeric;
    }

    /**
     * Prepare the stock quantity value for storage.
     */
    public function set(Model $model, string $key, mixed $value, array $attributes): float
    {
        return round((float) ($value ?? 0), 2);
    }
}
