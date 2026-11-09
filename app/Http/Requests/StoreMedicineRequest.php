<?php

namespace App\Http\Requests;

use App\Enums\MedicineType;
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
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'code' => ['nullable', 'string', 'max:255', Rule::unique('medicines', 'code')->ignore($this->route('inventory'))],
            'category' => ['nullable', 'string', 'max:255'],
            'medicine_family_id' => ['required', 'integer', Rule::exists('medicine_families', 'id')],
            'type' => ['required', 'string', Rule::enum(MedicineType::class)],
            'company' => ['required', 'string', 'max:255'],
            'dosage' => ['required', 'string', 'max:255'],
            'unit' => ['required', 'string', 'max:255'],
            'stock_quantity' => ['required', 'integer', 'min:0'],
            'reorder_level' => ['required', 'integer', 'min:0'],
            'purchase_price' => ['required', 'numeric', 'min:0'],
            'sale_price' => ['required', 'numeric', 'min:0'],
            'purchase_quantity' => ['nullable', 'numeric', 'min:0.01'],
            'purchased_at' => ['nullable', 'date'],
        ];
    }
}
