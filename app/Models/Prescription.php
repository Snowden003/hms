<?php

namespace App\Models;

use Database\Factories\PrescriptionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property int $visit_id
 * @property int $doctor_id
 * @property string|null $diagnosis
 * @property string|null $instructions
 * @property string|null $patient_guidance
 * @property string $status
 * @property \Illuminate\Support\Carbon|null $sent_to_pharmacy_at
 * @property \Illuminate\Support\Carbon|null $dispensed_at
 * @property int|null $dispensed_by
 * @property int|null $invoice_id
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 *
 * @property-read Visit $visit
 * @property-read User $doctor
 * @property-read User|null $dispenser
 * @property-read Invoice|null $invoice
 * @property-read \Illuminate\Database\Eloquent\Collection<int, PrescriptionItem> $items
 */
#[Fillable(['visit_id', 'doctor_id', 'diagnosis', 'instructions', 'patient_guidance', 'status', 'sent_to_pharmacy_at', 'dispensed_at', 'dispensed_by', 'invoice_id'])]
class Prescription extends Model
{
    /** @use HasFactory<PrescriptionFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sent_to_pharmacy_at' => 'datetime',
            'dispensed_at' => 'datetime',
        ];
    }

    /**
     * The visit this prescription belongs to.
     *
     * @return BelongsTo<Visit, $this>
     */
    public function visit(): BelongsTo
    {
        return $this->belongsTo(Visit::class);
    }

    /**
     * The doctor who wrote this prescription.
     *
     * @return BelongsTo<User, $this>
     */
    public function doctor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'doctor_id');
    }

    /**
     * The pharmacist who dispensed this prescription.
     *
     * @return BelongsTo<User, $this>
     */
    public function dispenser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dispensed_by');
    }

    /**
     * The invoice created for this prescription.
     *
     * @return BelongsTo<Invoice, $this>
     */
    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }

    /**
     * The items in this prescription.
     *
     * @return HasMany<PrescriptionItem, $this>
     */
    public function items(): HasMany
    {
        return $this->hasMany(PrescriptionItem::class);
    }
}
