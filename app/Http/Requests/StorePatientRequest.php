<?php

namespace App\Http\Requests;

use App\Enums\VisitType;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePatientRequest extends FormRequest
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
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $visitTypes = implode(',', array_column(VisitType::cases(), 'value'));

        return [
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'gender' => ['nullable', 'string', 'in:male,female,other'],

            'service_type' => ['required', 'string', 'in:'.$visitTypes],
            'doctor_id' => [
                Rule::requiredIf($this->input('service_type') === VisitType::DoctorVisit->value),
                'nullable',
                'exists:users,id',
            ],
            'fee' => ['required', 'numeric', 'min:0'],
            'is_paid' => ['nullable', 'boolean'],
            'paid_amount' => ['nullable', 'numeric', 'min:0'],
        ];
    }
}
