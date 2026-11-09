<?php

namespace App\Notifications;

use App\Models\LabTest;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class NewLabOrderNotification extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(public LabTest $labTest) {}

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
        $patient = $this->labTest->visit->patient;

        return [
            'title' => 'New Laboratory Order',
            'message' => "Patient {$patient->full_name} has been sent to the laboratory.",
            'lab_test_id' => $this->labTest->id,
            'visit_id' => $this->labTest->visit_id,
            'patient_id' => $patient->id,
            'patient_name' => $patient->full_name,
            'test_name' => $this->labTest->name,
        ];
    }
}
