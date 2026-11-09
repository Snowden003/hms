<?php

namespace App\Models;

use Database\Factories\SupplierFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property string|null $company_name
 * @property string|null $contact_person
 * @property string|null $email
 * @property string|null $phone
 * @property string|null $address
 * @property string|null $tax_number
 * @property string|null $payment_terms
 * @property string|null $notes
 * @property bool $is_active
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Collection<int, MedicinePurchase> $purchases
 * @property-read Collection<int, SupplierPayment> $payments
 */
#[Fillable([
    'name',
    'company_name',
    'contact_person',
    'email',
    'phone',
    'address',
    'tax_number',
    'payment_terms',
    'notes',
    'is_active',
])]
class Supplier extends Model
{
    /** @use HasFactory<SupplierFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    /**
     * The purchases made from this supplier.
     *
     * @return HasMany<MedicinePurchase, $this>
     */
    public function purchases(): HasMany
    {
        return $this->hasMany(MedicinePurchase::class);
    }

    /**
     * Payments made to this supplier.
     *
     * @return HasMany<SupplierPayment, $this>
     */
    public function payments(): HasMany
    {
        return $this->hasMany(SupplierPayment::class);
    }

    /**
     * Calculate total purchased amount from this supplier.
     */
    public function getTotalPurchasedAttribute(): float
    {
        return (float) $this->purchases()->sum('total_price');
    }

    /**
     * Calculate total payments made to this supplier.
     */
    public function getTotalPaidAttribute(): float
    {
        return (float) $this->payments()->sum('amount');
    }

    /**
     * Calculate outstanding balance owed to this supplier.
     */
    public function getBalanceDueAttribute(): float
    {
        return max(0, $this->total_purchased - $this->total_paid);
    }
}
