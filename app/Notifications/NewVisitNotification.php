<?php

namespace App\Notifications;

use App\Models\Visit;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class NewVisitNotification extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(public Visit $visit) {}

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
        $patient = $this->visit->patient;
        $serviceType = $this->visit->service_type;
        $serviceLabel = $serviceType?->label() ?? 'Visit';

        return [
            'title' => "New {$serviceLabel}",
            'message' => "Patient {$patient->full_name} has been sent for {$serviceLabel}.",
            'visit_id' => $this->visit->id,
            'patient_id' => $patient->id,
            'patient_name' => $patient->full_name,
            'service_type' => $serviceType?->value,
        ];
    }
}
