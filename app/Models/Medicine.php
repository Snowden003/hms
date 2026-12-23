<?php

namespace App\Models;

use App\Casts\StockQuantityCast;
use Database\Factories\MedicineFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property string|null $code
 * @property string|null $category
 * @property int|null $medicine_family_id
 * @property string|null $type
 * @property string|null $company
 * @property string|null $dosage
 * @property string $unit
 * @property int|float $stock_quantity
 * @property int $reorder_level
 * @property string|float $unit_price
 * @property string|float $purchase_price
 * @property string|float $sale_price
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read MedicineFamily|null $family
 * @property-read Collection<int, MedicinePurchase> $purchases
 * @property-read Collection<int, OverTheCounterSaleItem> $overTheCounterSaleItems
 * @property-read Collection<int, PrescriptionItem> $prescriptionItems
 */
#[Fillable(['name', 'code', 'page_number', 'manufacturing_date', 'expiration_date', 'category', 'medicine_family_id', 'type', 'company', 'dosage', 'unit', 'stock_quantity', 'reorder_level', 'unit_price', 'purchase_price', 'sale_price'])]
class Medicine extends Model
{
    /** @use HasFactory<MedicineFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'unit_price' => 'decimal:2',
            'purchase_price' => 'decimal:2',
            'sale_price' => 'decimal:2',
            'stock_quantity' => StockQuantityCast::class,
            'reorder_level' => 'integer',
            'manufacturing_date' => 'date',
            'expiration_date' => 'date',
        ];
    }

    /**
     * The family this medicine belongs to.
     *
     * @return BelongsTo<MedicineFamily, $this>
     */
    public function family(): BelongsTo
    {
        return $this->belongsTo(MedicineFamily::class, 'medicine_family_id');
    }

    /**
     * The purchases made for this medicine.
     *
     * @return HasMany<MedicinePurchase, $this>
     */
    public function purchases(): HasMany
    {
        return $this->hasMany(MedicinePurchase::class);
    }

    /**
     * The over-the-counter sale items that reference this medicine.
     *
     * @return HasMany<OverTheCounterSaleItem, $this>
     */
    public function overTheCounterSaleItems(): HasMany
    {
        return $this->hasMany(OverTheCounterSaleItem::class);
    }

    /**
     * The prescription items that reference this medicine.
     *
     * @return HasMany<PrescriptionItem, $this>
     */
    public function prescriptionItems(): HasMany
    {
        return $this->hasMany(PrescriptionItem::class);
    }
}
