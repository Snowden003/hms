<?php

namespace App\Models;

use App\Enums\VisitType;
use Database\Factories\VisitFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $patient_id
 * @property int|null $doctor_id
 * @property string $status
 * @property VisitType|null $service_type
 * @property string|null $complaint
 * @property string|null $diagnosis
 * @property string|null $notes
 * @property string|null $treatment_plan
 * @property array<string, mixed>|null $vital_signs
 * @property string|null $follow_up_date
 * @property Carbon|null $checked_in_at
 * @property Carbon|null $completed_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Patient $patient
 * @property-read User|null $doctor
 * @property-read Collection<int, Prescription> $prescriptions
 * @property-read Collection<int, LabTest> $labTests
 * @property-read Invoice|null $invoice
 */
#[Fillable(['patient_id', 'doctor_id', 'status', 'service_type', 'complaint', 'diagnosis', 'notes', 'treatment_plan', 'vital_signs', 'follow_up_date', 'checked_in_at', 'completed_at'])]
class Visit extends Model
{
    /** @use HasFactory<VisitFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'checked_in_at' => 'datetime',
            'completed_at' => 'datetime',
            'follow_up_date' => 'date',
            'service_type' => VisitType::class,
            'vital_signs' => 'array',
        ];
    }

    /**
     * The patient who owns this visit.
     *
     * @return BelongsTo<Patient, $this>
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    /**
     * The doctor assigned to this visit.
     *
     * @return BelongsTo<User, $this>
     */
    public function doctor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'doctor_id');
    }

    /**
     * The prescriptions written during this visit.
     *
     * @return HasMany<Prescription, $this>
     */
    public function prescriptions(): HasMany
    {
        return $this->hasMany(Prescription::class);
    }

    /**
     * The lab tests requested during this visit.
     *
     * @return HasMany<LabTest, $this>
     */
    public function labTests(): HasMany
    {
        return $this->hasMany(LabTest::class);
    }

    /**
     * The invoice for this visit.
     *
     * @return HasOne<Invoice, $this>
     */
    public function invoice(): HasOne
    {
        return $this->hasOne(Invoice::class);
    }
}
