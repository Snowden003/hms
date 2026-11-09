<?php

namespace App\Concerns;

use App\Enums\DoctorShift;
use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;

trait ProfileValidationRules
{
    /**
     * Get the validation rules used to validate user profiles.
     *
     * @return array<string, array<int, ValidationRule|array<mixed>|string>>
     */
    protected function profileRules(?int $userId = null): array
    {
        $rules = [
            'name' => $this->nameRules(),
            'last_name' => ['nullable', 'string', 'max:255'],
            'email' => $this->emailRules($userId),
            'username' => $this->usernameRules($userId),
            'phone' => ['nullable', 'string', 'max:30'],
        ];

        if ($this->user()?->hasRole(UserRole::Doctor)) {
            $rules['specialty'] = ['nullable', 'string', 'max:100'];
            $rules['license_number'] = ['nullable', 'string', 'max:50'];
            $rules['bio'] = ['nullable', 'string', 'max:1000'];
            $rules['consultation_fee'] = ['nullable', 'integer', 'min:0'];
            $rules['shift'] = ['nullable', 'string', Rule::in(array_map(fn ($case) => $case->value, DoctorShift::cases()))];
        }

        return $rules;
    }

    /**
     * Get the validation rules used to validate user names.
     *
     * @return array<int, ValidationRule|array<mixed>|string>
     */
    protected function nameRules(): array
    {
        return ['required', 'string', 'max:255'];
    }

    /**
     * Get the validation rules used to validate user emails.
     *
     * @return array<int, ValidationRule|array<mixed>|string>
     */
    protected function emailRules(?int $userId = null): array
    {
        return [
            'required',
            'string',
            'email',
            'max:255',
            $userId === null
                ? Rule::unique(User::class)
                : Rule::unique(User::class)->ignore($userId),
        ];
    }

    /**
     * Get the validation rules used to validate usernames.
     *
     * @return array<int, ValidationRule|array<mixed>|string>
     */
    protected function usernameRules(?int $userId = null): array
    {
        return [
            'nullable',
            'string',
            'max:255',
            $userId === null
                ? Rule::unique(User::class, 'username')
                : Rule::unique(User::class, 'username')->ignore($userId),
        ];
    }
}
