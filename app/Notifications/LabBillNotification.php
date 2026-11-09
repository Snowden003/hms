<?php

namespace App\Notifications;

use App\Models\LabTest;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class LabBillNotification extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(public LabTest $labTest, public float $amount) {}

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
            'title' => 'Laboratory Bill',
            'message' => "A laboratory bill of {$this->amount} for {$patient->full_name} is waiting for settlement at reception.",
            'lab_test_id' => $this->labTest->id,
            'invoice_id' => $this->labTest->invoice_id,
            'visit_id' => $this->labTest->visit_id,
            'patient_id' => $patient->id,
            'patient_name' => $patient->full_name,
            'test_name' => $this->labTest->name,
            'amount' => $this->amount,
        ];
    }
}
