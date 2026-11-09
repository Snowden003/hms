<?php

namespace Database\Factories;

use App\Enums\AppointmentStatus;
use App\Enums\AppointmentType;
use App\Models\Appointment;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Appointment>
 */
class AppointmentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $date = fake()->dateTimeBetween('now', '+14 days')->format('Y-m-d');
        $hour = fake()->numberBetween(8, 16);
        $start = sprintf('%02d:00:00', $hour);
        $end = sprintf('%02d:30:00', $hour);

        return [
            'appointment_number' => Appointment::generateAppointmentNumber(),
            'patient_id' => Patient::factory(),
            'doctor_id' => User::factory()->doctor(),
            'appointment_date' => $date,
            'start_time' => $start,
            'end_time' => $end,
            'status' => AppointmentStatus::Scheduled,
            'type' => AppointmentType::Consultation,
            'reason' => fake()->sentence(),
            'cancellation_reason' => null,
            'visit_id' => null,
            'created_by' => null,
        ];
    }

    /**
     * Indicate that the appointment is confirmed.
     */
    public function confirmed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => AppointmentStatus::Confirmed,
        ]);
    }

    /**
     * Indicate that the appointment is completed.
     */
    public function completed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => AppointmentStatus::Completed,
        ]);
    }

    /**
     * Indicate that the appointment is cancelled.
     */
    public function cancelled(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => AppointmentStatus::Cancelled,
            'cancellation_reason' => fake()->sentence(),
        ]);
    }
}
