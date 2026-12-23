<?php

namespace App\Models;

use Database\Factories\MedicinePurchaseFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $medicine_id
 * @property string|float $quantity
 * @property string|float $unit_price
 * @property string|float $total_price
 * @property Carbon $purchased_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Medicine $medicine
 */
#[Fillable([
    'medicine_id',
    'quantity',
    'unit_price',
    'total_price',
    'purchased_at',
])]
class MedicinePurchase extends Model
{
    /** @use HasFactory<MedicinePurchaseFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'quantity' => 'decimal:2',
            'unit_price' => 'decimal:2',
            'total_price' => 'decimal:2',
            'purchased_at' => 'datetime',
        ];
    }

    /**
     * The medicine that was purchased.
     *
     * @return BelongsTo<Medicine, $this>
     */
    public function medicine(): BelongsTo
    {
        return $this->belongsTo(Medicine::class);
    }
}
