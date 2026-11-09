<?php

namespace App\Models;

use Database\Factories\OverTheCounterSaleItemFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property int $over_the_counter_sale_id
 * @property int $medicine_id
 * @property string|float $quantity
 * @property string|float $unit_price
 * @property string|float $total_price
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 *
 * @property-read OverTheCounterSale $sale
 * @property-read Medicine $medicine
 */
#[Fillable(['over_the_counter_sale_id', 'medicine_id', 'quantity', 'unit_price', 'total_price'])]
class OverTheCounterSaleItem extends Model
{
    /** @use HasFactory<OverTheCounterSaleItemFactory> */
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
        ];
    }

    /**
     * The sale this item belongs to.
     *
     * @return BelongsTo<OverTheCounterSale, $this>
     */
    public function sale(): BelongsTo
    {
        return $this->belongsTo(OverTheCounterSale::class, 'over_the_counter_sale_id');
    }

    /**
     * The medicine sold.
     *
     * @return BelongsTo<Medicine, $this>
     */
    public function medicine(): BelongsTo
    {
        return $this->belongsTo(Medicine::class);
    }
}
