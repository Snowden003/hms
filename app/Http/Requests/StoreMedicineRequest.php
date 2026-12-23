<?php

namespace App\Http\Requests;

use App\Enums\MedicineType;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMedicineRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'manufacturing_date' => $this->parseDateInput($this->input('manufacturing_date')),
            'expiration_date' => $this->parseDateInput($this->input('expiration_date')),
            'purchased_at' => $this->parseDateInput($this->input('purchased_at')),
        ]);
    }

    protected function parseDateInput(?string $date): ?string
    {
        if (empty($date)) {
            return null;
        }

        if (preg_match('/^(\d{4})-(\d{1,2})-(\d{1,2})$/', $date, $matches)) {
            $year = (int) $matches[1];
            $month = (int) $matches[2];
            $day = (int) $matches[3];

            if ($year >= 1300 && $year < 1700) {
                [$gy, $gm, $gd] = $this->jalaliToGregorian($year, $month, $day);

                return sprintf('%04d-%02d-%02d', $gy, $gm, $gd);
            }
        }

        return $date;
    }

    protected function jalaliToGregorian(int $jy, int $jm, int $jd): array
    {
        $gy = ($jy <= 979) ? 621 : 1600;
        $jy = ($jy <= 979) ? $jy - 0 : $jy - 979;
        $days = (365 * $jy) + (((int) ($jy / 33)) * 8) + ((int) (($jy % 33 + 3) / 4))
            + 78 + $jd + (($jm < 7) ? ($jm - 1) * 31 : (($jm - 7) * 30) + 186);
        $gy += 400 * ((int) ($days / 146097));
        $days %= 146097;
        if ($days > 36524) {
            $gy += 100 * ((int) (--$days / 36524));
            $days %= 36524;
            if ($days >= 365) {
                $days++;
            }
        }
        $gy += 4 * ((int) ($days / 1461));
        $days %= 1461;
        if ($days > 365) {
            $gy += (int) (($days - 1) / 365);
            $days = ($days - 1) % 365;
        }
        $gd = $days + 1;
        $sal_a = [0, 31, (($gy % 4 == 0 && $gy % 100 != 0) || ($gy % 400 == 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
        for ($gm = 0; $gm < 13; $gm++) {
            $v = $sal_a[$gm];
            if ($gd <= $v) {
                break;
            }
            $gd -= $v;
        }

        return [$gy, $gm, $gd];
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'code' => ['nullable', 'string', 'max:255', Rule::unique('medicines', 'code')->ignore($this->route('inventory'))],
            'page_number' => ['nullable', 'string', 'max:255'],
            'manufacturing_date' => ['nullable', 'date'],
            'expiration_date' => ['nullable', 'date'],
            'category' => ['nullable', 'string', 'max:255'],
            'medicine_family_id' => ['nullable', 'integer', Rule::exists('medicine_families', 'id')],
            'type' => ['nullable', 'string', Rule::enum(MedicineType::class)],
            'company' => ['nullable', 'string', 'max:255'],
            'dosage' => ['nullable', 'string', 'max:255'],
            'unit' => ['required', 'string', 'max:255'],
            'stock_quantity' => ['required', 'numeric', 'min:0'],
            'reorder_level' => ['required', 'integer', 'min:0'],
            'purchase_price' => ['required', 'numeric', 'min:0'],
            'sale_price' => ['required', 'numeric', 'min:0'],
            'purchase_quantity' => ['nullable', 'numeric', 'min:0.01'],
            'purchased_at' => ['nullable', 'date'],
        ];
    }
}
