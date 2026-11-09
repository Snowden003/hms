<?php

namespace App\Models;

use Database\Factories\SupplierPaymentFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $supplier_id
 * @property int|null $medicine_purchase_id
 * @property string|float $amount
 * @property string $payment_method
 * @property string|null $reference_number
 * @property Carbon $paid_at
 * @property string|null $notes
 * @property int|null $recorded_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Supplier $supplier
 * @property-read MedicinePurchase|null $medicinePurchase
 * @property-read User|null $recorder
 */
#[Fillable([
    'supplier_id',
    'medicine_purchase_id',
    'amount',
    'payment_method',
    'reference_number',
    'paid_at',
    'notes',
    'recorded_by',
])]
class SupplierPayment extends Model
{
    /** @use HasFactory<SupplierPaymentFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'paid_at' => 'datetime',
        ];
    }

    /**
     * The supplier this payment belongs to.
     *
     * @return BelongsTo<Supplier, $this>
     */
    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    /**
     * The specific purchase this payment is associated with, if any.
     *
     * @return BelongsTo<MedicinePurchase, $this>
     */
    public function medicinePurchase(): BelongsTo
    {
        return $this->belongsTo(MedicinePurchase::class);
    }

    /**
     * The staff member who recorded this payment.
     *
     * @return BelongsTo<User, $this>
     */
    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
