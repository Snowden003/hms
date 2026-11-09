<?php

namespace App\Notifications;

use App\Models\Prescription;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class PrescriptionPaymentNotification extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(public Prescription $prescription) {}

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
        $patient = $this->prescription->visit->patient;
        $medicineNames = $this->prescription->items
            ->map(fn ($item) => $item->medicine->name)
            ->implode(', ');

        return [
            'title' => 'Prescription Payment',
            'message' => "A prescription for {$patient->full_name} is waiting for payment at reception. Medicines: {$medicineNames}",
            'prescription_id' => $this->prescription->id,
            'invoice_id' => $this->prescription->invoice_id,
            'visit_id' => $this->prescription->visit_id,
            'patient_id' => $patient->id,
            'patient_name' => $patient->full_name,
            'medicines' => $medicineNames,
            'total' => (float) $this->prescription->items->sum(
                fn ($item) => (float) $item->quantity * (float) $item->medicine->sale_price
            ),
        ];
    }
}
