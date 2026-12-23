<?php

namespace App\Models;

use Database\Factories\MedicineFamilyFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Collection<int, Medicine> $medicines
 */
#[Fillable(['name'])]
class MedicineFamily extends Model
{
    /** @use HasFactory<MedicineFamilyFactory> */
    use HasFactory;

    /**
     * The medicines belonging to this family.
     *
     * @return HasMany<Medicine, $this>
     */
    public function medicines(): HasMany
    {
        return $this->hasMany(Medicine::class);
    }
}
