<?php

namespace App\Http\Controllers;

use App\Enums\AppointmentStatus;
use App\Enums\AppointmentType;
use App\Enums\DoctorShift;
use App\Enums\InvoiceItemType;
use App\Enums\UserRole;
use App\Enums\VisitType;
use App\Http\Requests\StoreAppointmentRequest;
use App\Http\Requests\UpdateAppointmentStatusRequest;
use App\Models\Appointment;
use App\Models\Invoice;
use App\Models\Patient;
use App\Models\User;
use App\Models\Visit;
use App\Notifications\AppointmentScheduledNotification;
use App\Notifications\NewVisitNotification;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AppointmentController extends Controller
{
    /**
     * Display a listing of appointments with stats, calendar/slot grid, and filters.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $isDoctor = $user !== null && $user->role === UserRole::Doctor;

        // Default doctor filter for doctors to themselves, otherwise null (all)
        $defaultDoctorId = $isDoctor ? $user->id : null;
        $doctorId = $request->filled('doctor_id')
            ? (int) $request->input('doctor_id')
            : $defaultDoctorId;

        $date = $request->input('date', now()->toDateString());
        $status = $request->input('status');
        $search = $request->input('search');
        $view = $request->input('view', 'slots'); // 'slots' or 'list'

        $doctors = User::where('role', UserRole::Doctor)
            ->orderBy('name')
            ->get(['id', 'name', 'specialty', 'shift', 'consultation_fee']);

        // Today's summary statistics
        $statsDate = now()->toDateString();
        $stats = [
            'today_total' => Appointment::whereDate('appointment_date', $statsDate)->count(),
            'today_confirmed' => Appointment::whereDate('appointment_date', $statsDate)->where('status', AppointmentStatus::Confirmed)->count(),
            'today_arrived' => Appointment::whereDate('appointment_date', $statsDate)->whereIn('status', [AppointmentStatus::Arrived, AppointmentStatus::InConsultation])->count(),
            'today_completed' => Appointment::whereDate('appointment_date', $statsDate)->where('status', AppointmentStatus::Completed)->count(),
            'today_scheduled' => Appointment::whereDate('appointment_date', $statsDate)->where('status', AppointmentStatus::Scheduled)->count(),
        ];

        // Appointments query
        $appointmentsQuery = Appointment::query()
            ->with([
                'patient:id,full_name,national_id,phone,gender',
                'doctor:id,name,specialty,shift',
                'visit:id,status',
            ])
            ->when($doctorId !== null, fn ($q) => $q->where('doctor_id', $doctorId))
            ->when($date !== null && $view === 'slots', fn ($q) => $q->whereDate('appointment_date', $date))
            ->when($date !== null && $view === 'list' && $request->filled('date'), fn ($q) => $q->whereDate('appointment_date', $date))
            ->when($status !== null, fn ($q) => $q->where('status', $status))
            ->when($search !== null, function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('appointment_number', 'like', "%{$search}%")
                        ->orWhereHas('patient', function ($p) use ($search) {
                            $p->where('full_name', 'like', "%{$search}%")
                                ->orWhere('phone', 'like', "%{$search}%")
                                ->orWhere('national_id', 'like', "%{$search}%");
                        });
                });
            })
            ->orderBy('appointment_date', 'asc')
            ->orderBy('start_time', 'asc');

        $appointments = $appointmentsQuery->get();

        // If in slot view, compute doctor slots for the selected date
        $targetDoctor = null;
        if ($doctorId !== null) {
            $targetDoctor = $doctors->firstWhere('id', $doctorId);
        } elseif ($doctors->isNotEmpty()) {
            $targetDoctor = $doctors->first();
        }

        $slots = [];
        if ($targetDoctor !== null) {
            $slots = $this->calculateSlots($targetDoctor, $date);
        }

        // Active patients list for appointment booking dropdown
        $patients = Patient::query()
            ->orderBy('full_name')
            ->limit(100)
            ->get(['id', 'full_name', 'national_id', 'phone']);

        return Inertia::render('appointments/index', [
            'appointments' => $appointments,
            'doctors' => $doctors,
            'patients' => $patients,
            'selectedDoctorId' => $targetDoctor?->id,
            'selectedDate' => $date,
            'slots' => $slots,
            'stats' => $stats,
            'filters' => [
                'doctor_id' => $doctorId,
                'date' => $date,
                'status' => $status,
                'search' => $search,
                'view' => $view,
            ],
            'statuses' => collect(AppointmentStatus::cases())->map(fn ($s) => [
                'value' => $s->value,
                'label' => $s->label(),
                'badge' => $s->badgeVariant(),
            ]),
            'types' => collect(AppointmentType::cases())->map(fn ($t) => [
                'value' => $t->value,
                'label' => $t->label(),
            ]),
        ]);
    }

    /**
     * Store a newly created appointment in storage.
     */
    public function store(StoreAppointmentRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $appointment = DB::transaction(function () use ($validated, $request) {
            $appointmentNumber = Appointment::generateAppointmentNumber();

            $appointment = Appointment::create([
                ...$validated,
                'appointment_number' => $appointmentNumber,
                'status' => AppointmentStatus::Scheduled,
                'created_by' => $request->user()?->id,
            ]);

            return $appointment;
        });

        $appointment->load(['patient', 'doctor']);

        // Notify doctor if creator is different
        if ($appointment->doctor !== null && $appointment->doctor->id !== $request->user()?->id) {
            $appointment->doctor->notify(new AppointmentScheduledNotification($appointment));
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Appointment {$appointment->appointment_number} scheduled successfully for {$appointment->patient->full_name}.",
        ]);

        return redirect()->back();
    }

    /**
     * Check in the patient: mark appointment as arrived and create active Visit + consultation invoice.
     */
    public function checkIn(Appointment $appointment, Request $request): RedirectResponse
    {
        if ($appointment->status === AppointmentStatus::Cancelled) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Cancelled appointments cannot be checked in.',
            ]);

            return redirect()->back();
        }

        if ($appointment->visit_id !== null) {
            Inertia::flash('toast', [
                'type' => 'info',
                'message' => 'Patient has already been checked in for this appointment.',
            ]);

            return redirect()->back();
        }

        DB::transaction(function () use ($appointment) {
            $appointment->loadMissing(['doctor', 'patient']);

            $visit = Visit::create([
                'patient_id' => $appointment->patient_id,
                'doctor_id' => $appointment->doctor_id,
                'status' => 'waiting',
                'service_type' => VisitType::DoctorVisit->value,
                'complaint' => $appointment->reason ?? 'Scheduled OPD Appointment',
                'checked_in_at' => now(),
            ]);

            $fee = (float) ($appointment->doctor?->consultation_fee ?? 0);
            $invoice = Invoice::create([
                'patient_id' => $appointment->patient_id,
                'visit_id' => $visit->id,
                'invoice_number' => 'INV-'.now()->format('YmdHis').'-'.rand(1000, 9999),
                'total_amount' => $fee,
                'paid_amount' => 0,
                'status' => $fee > 0 ? 'pending' : 'paid',
                'paid_at' => $fee > 0 ? null : now(),
            ]);

            $invoice->items()->create([
                'description' => 'Doctor Consultation',
                'type' => InvoiceItemType::Visit->value,
                'quantity' => 1,
                'unit_price' => $fee,
                'total_price' => $fee,
            ]);

            $appointment->update([
                'status' => AppointmentStatus::Arrived,
                'visit_id' => $visit->id,
            ]);

            if ($appointment->doctor !== null) {
                $appointment->doctor->notify(new NewVisitNotification($visit));
            }
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Patient {$appointment->patient->full_name} checked in successfully. Consultation queue created.",
        ]);

        return redirect()->back();
    }

    /**
     * Update appointment status (e.g. confirmed, cancelled, no_show, completed).
     */
    public function updateStatus(Appointment $appointment, UpdateAppointmentStatusRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $appointment->update([
            'status' => $validated['status'],
            'cancellation_reason' => $validated['status'] === AppointmentStatus::Cancelled->value
                ? ($validated['cancellation_reason'] ?? 'Cancelled by staff')
                : null,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Appointment {$appointment->appointment_number} marked as {$appointment->status->label()}.",
        ]);

        return redirect()->back();
    }

    /**
     * Cancel an appointment.
     */
    public function destroy(Appointment $appointment): RedirectResponse
    {
        $appointment->update([
            'status' => AppointmentStatus::Cancelled,
            'cancellation_reason' => 'Deleted / cancelled from schedule.',
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Appointment {$appointment->appointment_number} has been cancelled.",
        ]);

        return redirect()->back();
    }

    /**
     * Get available slots for a doctor on a specific date (JSON API endpoint).
     */
    public function slots(Request $request): JsonResponse
    {
        $request->validate([
            'doctor_id' => ['required', 'integer', 'exists:users,id'],
            'date' => ['required', 'date'],
        ]);

        /** @var User $doctor */
        $doctor = User::findOrFail((int) $request->input('doctor_id'));
        $date = (string) $request->input('date');

        $slots = $this->calculateSlots($doctor, $date);

        return response()->json([
            'doctor' => [
                'id' => $doctor->id,
                'name' => $doctor->name,
                'shift' => $doctor->shift?->value,
            ],
            'date' => $date,
            'slots' => $slots,
        ]);
    }

    /**
     * Calculate 30-minute slots for a doctor on a given date.
     *
     * @return array<int, array{
     *     start_time: string,
     *     end_time: string,
     *     label: string,
     *     is_available: bool,
     *     appointment: array<string, mixed>|null
     * }>
     */
    private function calculateSlots(User $doctor, string $date): array
    {
        // Determine working window from shift
        $shift = $doctor->shift;
        $startHour = 8;
        $endHour = 16;

        if ($shift === DoctorShift::Morning) {
            $startHour = 8;
            $endHour = 13;
        } elseif ($shift === DoctorShift::Evening) {
            $startHour = 14;
            $endHour = 19;
        }

        // Fetch existing active appointments for that doctor on that date
        $bookedAppointments = Appointment::where('doctor_id', $doctor->id)
            ->whereDate('appointment_date', $date)
            ->active()
            ->with('patient:id,full_name,national_id,phone')
            ->get();

        $slots = [];
        $cursor = Carbon::parse("{$date} {$startHour}:00:00");
        $endLimit = Carbon::parse("{$date} {$endHour}:00:00");

        while ($cursor < $endLimit) {
            $slotStart = $cursor->format('H:i');
            $slotEnd = $cursor->copy()->addMinutes(30)->format('H:i');

            // Check if any booked appointment overlaps with this slot
            $matchingAppointment = $bookedAppointments->first(function (Appointment $apt) use ($slotStart, $slotEnd) {
                $aptStart = substr($apt->start_time, 0, 5);
                $aptEnd = substr($apt->end_time, 0, 5);

                return $aptStart < $slotEnd && $aptEnd > $slotStart;
            });

            $slots[] = [
                'start_time' => $slotStart,
                'end_time' => $slotEnd,
                'label' => "{$slotStart} - {$slotEnd}",
                'is_available' => $matchingAppointment === null,
                'appointment' => $matchingAppointment ? [
                    'id' => $matchingAppointment->id,
                    'appointment_number' => $matchingAppointment->appointment_number,
                    'patient_name' => $matchingAppointment->patient->full_name,
                    'patient_national_id' => $matchingAppointment->patient->national_id,
                    'patient_phone' => $matchingAppointment->patient->phone,
                    'status' => $matchingAppointment->status->value,
                    'status_label' => $matchingAppointment->status->label(),
                    'type' => $matchingAppointment->type->value,
                    'type_label' => $matchingAppointment->type->label(),
                    'reason' => $matchingAppointment->reason,
                    'visit_id' => $matchingAppointment->visit_id,
                ] : null,
            ];

            $cursor->addMinutes(30);
        }

        return $slots;
    }
}
