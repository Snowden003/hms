<?php

namespace App\Models;

use Database\Factories\OverTheCounterSaleFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $sale_number
 * @property string $customer_name
 * @property string|null $customer_phone
 * @property string $status
 * @property string|float $total_amount
 * @property Carbon|null $paid_at
 * @property Carbon|null $dispensed_at
 * @property int|null $dispensed_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User|null $dispenser
 * @property-read Collection<int, OverTheCounterSaleItem> $items
 */
#[Fillable(['sale_number', 'customer_name', 'customer_phone', 'status', 'total_amount', 'paid_at', 'dispensed_at', 'dispensed_by'])]
class OverTheCounterSale extends Model
{
    /** @use HasFactory<OverTheCounterSaleFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'total_amount' => 'decimal:2',
            'paid_at' => 'datetime',
            'dispensed_at' => 'datetime',
        ];
    }

    /**
     * The pharmacist who dispensed this sale.
     *
     * @return BelongsTo<User, $this>
     */
    public function dispenser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dispensed_by');
    }

    /**
     * The items in this sale.
     *
     * @return HasMany<OverTheCounterSaleItem, $this>
     */
    public function items(): HasMany
    {
        return $this->hasMany(OverTheCounterSaleItem::class);
    }
}
