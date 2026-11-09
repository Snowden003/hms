<?php

namespace App\Models;

use Database\Factories\MedicineFamilyFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string $name
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 *
 * @property-read \Illuminate\Database\Eloquent\Collection<int, Medicine> $medicines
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
