<?php

namespace App\Models;

use Database\Factories\MedicinePurchaseFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $medicine_id
 * @property int|null $supplier_id
 * @property string|float $quantity
 * @property string|float $unit_price
 * @property string|float $total_price
 * @property string|null $supplier
 * @property string $payment_status
 * @property string|float $paid_amount
 * @property Carbon|null $due_date
 * @property string|null $invoice_reference
 * @property Carbon $purchased_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Medicine $medicine
 * @property-read Supplier|null $supplierRelation
 * @property-read Collection<int, SupplierPayment> $payments
 */
#[Fillable([
    'medicine_id',
    'supplier_id',
    'quantity',
    'unit_price',
    'total_price',
    'supplier',
    'payment_status',
    'paid_amount',
    'due_date',
    'invoice_reference',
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
            'paid_amount' => 'decimal:2',
            'due_date' => 'date',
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

    /**
     * The supplier entity for this purchase.
     *
     * @return BelongsTo<Supplier, $this>
     */
    public function supplierRelation(): BelongsTo
    {
        return $this->belongsTo(Supplier::class, 'supplier_id');
    }

    /**
     * Payments made against this purchase.
     *
     * @return HasMany<SupplierPayment, $this>
     */
    public function payments(): HasMany
    {
        return $this->hasMany(SupplierPayment::class);
    }

    /**
     * Outstanding balance remaining for this purchase.
     */
    public function getRemainingBalanceAttribute(): float
    {
        return max(0, (float) $this->total_price - (float) $this->paid_amount);
    }

    /**
     * Get displayable supplier name (from relation or legacy text).
     */
    public function getSupplierDisplayNameAttribute(): string
    {
        return $this->supplierRelation?->name ?? $this->supplier ?? 'Direct / Counter';
    }
}
