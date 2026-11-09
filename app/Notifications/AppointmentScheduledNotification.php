<?php

namespace App\Notifications;

use App\Models\Appointment;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class AppointmentScheduledNotification extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(public Appointment $appointment) {}

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $patient = $this->appointment->patient;
        $date = $this->appointment->appointment_date->format('M d, Y');
        $time = substr($this->appointment->start_time, 0, 5);

        return [
            'title' => 'New Appointment Scheduled',
            'message' => "Appointment {$this->appointment->appointment_number} booked for patient {$patient->full_name} on {$date} at {$time}.",
            'appointment_id' => $this->appointment->id,
            'patient_id' => $patient->id,
            'patient_name' => $patient->full_name,
            'appointment_date' => $this->appointment->appointment_date->toDateString(),
            'start_time' => $this->appointment->start_time,
        ];
    }
}
