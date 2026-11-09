<?php

namespace App\Models;

use App\Enums\AppointmentStatus;
use App\Enums\AppointmentType;
use Database\Factories\AppointmentFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $appointment_number
 * @property int $patient_id
 * @property int $doctor_id
 * @property Carbon $appointment_date
 * @property string $start_time
 * @property string $end_time
 * @property AppointmentStatus $status
 * @property AppointmentType $type
 * @property string|null $reason
 * @property string|null $cancellation_reason
 * @property int|null $visit_id
 * @property int|null $created_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Patient $patient
 * @property-read User $doctor
 * @property-read Visit|null $visit
 * @property-read User|null $creator
 *
 * @method static Builder<static> forDoctor(int $doctorId)
 * @method static Builder<static> forDate(string $date)
 * @method static Builder<static> active()
 */
#[Fillable([
    'appointment_number',
    'patient_id',
    'doctor_id',
    'appointment_date',
    'start_time',
    'end_time',
    'status',
    'type',
    'reason',
    'cancellation_reason',
    'visit_id',
    'created_by',
])]
class Appointment extends Model
{
    /** @use HasFactory<AppointmentFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'appointment_date' => 'date:Y-m-d',
            'status' => AppointmentStatus::class,
            'type' => AppointmentType::class,
        ];
    }

    /**
     * Get the patient associated with the appointment.
     *
     * @return BelongsTo<Patient, $this>
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    /**
     * Get the doctor associated with the appointment.
     *
     * @return BelongsTo<User, $this>
     */
    public function doctor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'doctor_id');
    }

    /**
     * Get the visit associated with the checked-in appointment.
     *
     * @return BelongsTo<Visit, $this>
     */
    public function visit(): BelongsTo
    {
        return $this->belongsTo(Visit::class);
    }

    /**
     * Get the staff user who created the appointment.
     *
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Scope a query to only include appointments for a specific doctor.
     *
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeForDoctor(Builder $query, int $doctorId): Builder
    {
        return $query->where('doctor_id', $doctorId);
    }

    /**
     * Scope a query to only include appointments for a specific date.
     *
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeForDate(Builder $query, string $date): Builder
    {
        return $query->whereDate('appointment_date', $date);
    }

    /**
     * Scope a query to only include active (non-cancelled, non-no-show) appointments.
     *
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->whereNotIn('status', [
            AppointmentStatus::Cancelled->value,
            AppointmentStatus::NoShow->value,
        ]);
    }

    /**
     * Generate a unique sequential appointment number.
     */
    public static function generateAppointmentNumber(): string
    {
        $todayPrefix = 'APT-'.now()->format('Ymd');
        $counter = 1;

        do {
            $candidate = sprintf('%s-%04d', $todayPrefix, $counter);
            $exists = static::where('appointment_number', $candidate)->exists();
            $counter++;
        } while ($exists);

        return $candidate;
    }
}
