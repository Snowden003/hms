<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Enums\DoctorShift;
use App\Enums\UserRole;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;

/**
 * @property int $id
 * @property string $name
 * @property string|null $last_name
 * @property string $email
 * @property string|null $username
 * @property string|null $specialty
 * @property string|null $phone
 * @property string|null $license_number
 * @property string|null $bio
 * @property int|null $consultation_fee
 * @property string|float $share_percentage
 * @property DoctorShift|null $shift
 * @property UserRole $role
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'last_name', 'email', 'username', 'role', 'password', 'specialty', 'phone', 'license_number', 'bio', 'consultation_fee', 'share_percentage', 'shift'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, PasskeyAuthenticatable, TwoFactorAuthenticatable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'role' => UserRole::class,
            'shift' => DoctorShift::class,
            'share_percentage' => 'decimal:2',
        ];
    }

    /**
     * Determine whether the user has the given role.
     */
    public function hasRole(UserRole|string $role): bool
    {
        return $this->role->value === ($role instanceof UserRole ? $role->value : $role);
    }

    /**
     * The visits assigned to this doctor.
     *
     * @return HasMany<Visit, $this>
     */
    public function visits(): HasMany
    {
        return $this->hasMany(Visit::class, 'doctor_id');
    }

    /**
     * The appointments assigned to this doctor.
     *
     * @return HasMany<Appointment, $this>
     */
    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class, 'doctor_id');
    }

    /**
     * Get the default dashboard route for this user based on their role.
     */
    public function dashboardRoute(): string
    {
        return match ($this->role) {
            UserRole::Receptionist => route('dashboards.reception'),
            UserRole::Doctor => route('dashboards.doctor'),
            UserRole::Pharmacist => route('dashboards.pharmacy'),
            UserRole::LabTechnician => route('dashboards.laboratory'),
            UserRole::Admin => route('dashboards.admin'),
            default => route('dashboards.reception'),
        };
    }
}
