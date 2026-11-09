<?php

namespace App\Models;

use Database\Factories\LabTestFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property int $visit_id
 * @property int|null $doctor_id
 * @property string $name
 * @property string|null $notes
 * @property string $status
 * @property string $priority
 * @property \Illuminate\Support\Carbon|null $sample_collected_at
 * @property \Illuminate\Support\Carbon|null $completed_at
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 *
 * @property int|null $invoice_id
 * @property-read Visit $visit
 * @property-read User|null $doctor
 * @property-read LabResult|null $result
 * @property-read Invoice|null $invoice
 */
#[Fillable(['visit_id', 'doctor_id', 'invoice_id', 'name', 'notes', 'status', 'priority', 'sample_collected_at', 'completed_at'])]
class LabTest extends Model
{
    /** @use HasFactory<LabTestFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *PE
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sample_collected_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    /**
     * The visit this lab test belongs to.
     *
     * @return BelongsTo<Visit, $this>
     */
    public function visit(): BelongsTo
    {
        return $this->belongsTo(Visit::class);
    }

    /**
     * The doctor who requested this lab test.
     *
     * @return BelongsTo<User, $this>
     */
    public function doctor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'doctor_id');
    }

    /**
     * The result for this lab test.
     *
     * @return HasOne<LabResult, $this>
     */
    public function result(): HasOne
    {
        return $this->hasOne(LabResult::class);
    }

    /**
     * The invoice created for this lab test settlement.
     *
     * @return BelongsTo<Invoice, $this>
     */
    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }
}
