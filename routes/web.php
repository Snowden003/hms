<?php

use App\Enums\UserRole;
use App\Http\Controllers\AI\AgentChatController;
use App\Http\Controllers\Api\MedicineSearchController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\Dashboard\AdminDashboardController;
use App\Http\Controllers\Dashboard\DoctorDashboardController;
use App\Http\Controllers\Dashboard\DoctorManagementController;
use App\Http\Controllers\Dashboard\LaboratoryDashboardController;
use App\Http\Controllers\Dashboard\LaboratoryManagementController;
use App\Http\Controllers\Dashboard\PharmacyDashboardController;
use App\Http\Controllers\Dashboard\PharmacyManagementController;
use App\Http\Controllers\Dashboard\ReceptionDashboardController;
use App\Http\Controllers\ExpenseController;
use App\Http\Controllers\FinanceController;
use App\Http\Controllers\InventoryController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\LabTestController;
use App\Http\Controllers\MedicineFamilyController;
use App\Http\Controllers\MedicinePurchaseController;
use App\Http\Controllers\NotificationPageController;
use App\Http\Controllers\OverTheCounterSaleController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\PrescriptionController;
use App\Http\Controllers\VisitController;
use App\Http\Controllers\WarehouseController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::redirect('/', '/login')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function (Request $request) {
        return redirect($request->user()->dashboardRoute());
    })->name('dashboard');
});

Route::prefix('dashboards')->name('dashboards.')->middleware(['auth', 'verified'])->group(function () {
    Route::get('admin', AdminDashboardController::class)
        ->middleware('role:'.UserRole::Admin->value)
        ->name('admin');

    Route::get('reception', ReceptionDashboardController::class)
        ->middleware('role:'.UserRole::Receptionist->value)
        ->name('reception');

    Route::get('reception/how-to-use', [ReceptionDashboardController::class, 'howToUse'])
        ->middleware('role:'.UserRole::Receptionist->value)
        ->name('reception.how-to-use');

    Route::post('reception/doctors', [ReceptionDashboardController::class, 'storeDoctor'])
        ->middleware('role:'.UserRole::Receptionist->value)
        ->name('reception.doctors.store');

    Route::post('reception/check-in', [ReceptionDashboardController::class, 'quickCheckIn'])
        ->middleware('role:'.UserRole::Receptionist->value)
        ->name('reception.check-in');

    Route::post('reception/queue/{visit}/status', [ReceptionDashboardController::class, 'updateQueueStatus'])
        ->middleware('role:'.UserRole::Receptionist->value)
        ->name('reception.queue.status');

    Route::get('doctors', DoctorManagementController::class)
        ->middleware('role:'.UserRole::Receptionist->value)
        ->name('doctors');

    Route::post('doctors', [DoctorManagementController::class, 'store'])
        ->middleware('role:'.UserRole::Receptionist->value)
        ->name('doctors.store');

    Route::put('doctors/{doctor}', [DoctorManagementController::class, 'update'])
        ->middleware('role:'.UserRole::Receptionist->value)
        ->name('doctors.update');

    Route::delete('doctors/{doctor}', [DoctorManagementController::class, 'destroy'])
        ->middleware('role:'.UserRole::Receptionist->value)
        ->name('doctors.destroy');

    Route::get('doctor', DoctorDashboardController::class)
        ->middleware('role:'.UserRole::Doctor->value)
        ->name('doctor');

    Route::get('doctor/patients', [DoctorDashboardController::class, 'patients'])
        ->middleware('role:'.UserRole::Doctor->value)
        ->name('doctor.patients');

    Route::put('doctor/profile', [DoctorDashboardController::class, 'updateProfile'])
        ->middleware('role:'.UserRole::Doctor->value)
        ->name('doctor.profile.update');

    Route::get('pharmacy', PharmacyDashboardController::class)
        ->middleware('role:'.UserRole::Pharmacist->value)
        ->name('pharmacy');

    Route::middleware('role:'.UserRole::Pharmacist->value.','.UserRole::Admin->value)
        ->group(function () {
            Route::get('ai-agent', function () {
                return Inertia::render('ai-agent/index', [
                    'agent' => [
                        'name' => 'HMS AI Agent',
                        'provider' => config('services.ai.provider', 'Google'),
                        'model' => config('services.ai.model'),
                    ],
                ]);
            })->name('ai-agent');
            Route::post('ai-agent/chat', [AgentChatController::class, 'chat'])
                ->name('ai-agent.chat');
        });

    Route::get('pharmacy-management', PharmacyManagementController::class)
        ->middleware('role:'.UserRole::Receptionist->value)
        ->name('pharmacy-management');

    Route::post('pharmacy-management', [PharmacyManagementController::class, 'store'])
        ->middleware('role:'.UserRole::Receptionist->value)
        ->name('pharmacy-management.store');

    Route::put('pharmacy-management/{pharmacist}', [PharmacyManagementController::class, 'update'])
        ->middleware('role:'.UserRole::Receptionist->value)
        ->name('pharmacy-management.update');

    Route::delete('pharmacy-management/{pharmacist}', [PharmacyManagementController::class, 'destroy'])
        ->middleware('role:'.UserRole::Receptionist->value)
        ->name('pharmacy-management.destroy');

    Route::get('laboratory-management', LaboratoryManagementController::class)
        ->middleware('role:'.UserRole::Receptionist->value)
        ->name('laboratory-management');

    Route::post('laboratory-management', [LaboratoryManagementController::class, 'store'])
        ->middleware('role:'.UserRole::Receptionist->value)
        ->name('laboratory-management.store');

    Route::put('laboratory-management/{technician}', [LaboratoryManagementController::class, 'update'])
        ->middleware('role:'.UserRole::Receptionist->value)
        ->name('laboratory-management.update');

    Route::delete('laboratory-management/{technician}', [LaboratoryManagementController::class, 'destroy'])
        ->middleware('role:'.UserRole::Receptionist->value)
        ->name('laboratory-management.destroy');

    Route::get('laboratory', LaboratoryDashboardController::class)
        ->middleware('role:'.UserRole::LabTechnician->value)
        ->name('laboratory');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('notifications', [NotificationPageController::class, 'index'])
        ->middleware('role:'.UserRole::Doctor->value.','.UserRole::Pharmacist->value.','.UserRole::LabTechnician->value.','.UserRole::Admin->value)
        ->name('notifications.index');

    Route::middleware('role:'.UserRole::Receptionist->value.','.UserRole::Admin->value)
        ->group(function () {
            Route::resource('patients', PatientController::class);
            Route::resource('expenses', ExpenseController::class)
                ->only(['index', 'store', 'destroy']);
            Route::get('finance', FinanceController::class)
                ->name('finance.index');

            Route::get('finance/pdf', [FinanceController::class, 'pdf'])
                ->name('finance.pdf');
            Route::get('invoices/payment-checks', [InvoiceController::class, 'paymentChecks'])
                ->name('invoices.payment-checks');
            Route::resource('invoices', InvoiceController::class)->only(['index', 'create', 'store', 'show']);
        });

    Route::resource('visits', VisitController::class)
        ->middleware('role:'.UserRole::Receptionist->value.','.UserRole::Doctor->value.','.UserRole::Admin->value);

    Route::middleware('role:'.UserRole::Receptionist->value.','.UserRole::Doctor->value.','.UserRole::Admin->value)
        ->group(function () {
            Route::get('appointments/slots', [AppointmentController::class, 'slots'])
                ->name('appointments.slots');
            Route::post('appointments/{appointment}/check-in', [AppointmentController::class, 'checkIn'])
                ->name('appointments.check-in');
            Route::patch('appointments/{appointment}/status', [AppointmentController::class, 'updateStatus'])
                ->name('appointments.status');
            Route::resource('appointments', AppointmentController::class);
        });

    Route::middleware('role:'.UserRole::Pharmacist->value.','.UserRole::Admin->value)
        ->get('warehouse', [WarehouseController::class, 'index'])
        ->name('warehouse.index');

    Route::middleware('role:'.UserRole::Pharmacist->value.','.UserRole::Admin->value)
        ->resource('inventory', InventoryController::class);

    Route::middleware('role:'.UserRole::Pharmacist->value.','.UserRole::Admin->value)
        ->resource('purchases', MedicinePurchaseController::class)
        ->only(['index', 'create', 'store']);

    Route::middleware('role:'.UserRole::Pharmacist->value.','.UserRole::Admin->value)
        ->resource('medicine-families', MedicineFamilyController::class)
        ->except(['show']);

    $prescriptionReaderRoles = UserRole::Doctor->value.','.UserRole::Pharmacist->value.','.UserRole::Receptionist->value.','.UserRole::Admin->value;
    $prescriptionWriterRoles = UserRole::Doctor->value.','.UserRole::Pharmacist->value.','.UserRole::Admin->value;

    Route::middleware('role:'.$prescriptionReaderRoles)
        ->get('prescriptions', [PrescriptionController::class, 'index'])
        ->name('prescriptions.index');

    Route::middleware('role:'.$prescriptionWriterRoles)
        ->get('prescriptions/create', [PrescriptionController::class, 'create'])
        ->name('prescriptions.create');

    Route::middleware('role:'.$prescriptionWriterRoles)
        ->post('prescriptions', [PrescriptionController::class, 'store'])
        ->name('prescriptions.store');

    Route::middleware('role:'.$prescriptionReaderRoles)
        ->get('prescriptions/{prescription}', [PrescriptionController::class, 'show'])
        ->name('prescriptions.show');

    $labTestViewerRoles = UserRole::Doctor->value.','.UserRole::LabTechnician->value.','.UserRole::Receptionist->value.','.UserRole::Admin->value;
    $labTestManagerRoles = UserRole::Doctor->value.','.UserRole::LabTechnician->value.','.UserRole::Admin->value;

    Route::middleware('role:'.$labTestViewerRoles)
        ->get('lab-tests', [LabTestController::class, 'index'])
        ->name('lab-tests.index');

    Route::middleware('role:'.$labTestManagerRoles)
        ->get('lab-tests/create', [LabTestController::class, 'create'])
        ->name('lab-tests.create');

    Route::middleware('role:'.$labTestManagerRoles)
        ->post('lab-tests', [LabTestController::class, 'store'])
        ->name('lab-tests.store');

    Route::middleware('role:'.$labTestViewerRoles)
        ->get('lab-tests/{lab_test}', [LabTestController::class, 'show'])
        ->name('lab-tests.show');

    Route::post('prescriptions/{prescription}/send-to-pharmacy', [PrescriptionController::class, 'sendToPharmacy'])
        ->middleware('role:'.UserRole::Doctor->value.','.UserRole::Admin->value)
        ->name('prescriptions.send-to-pharmacy');
    Route::post('prescriptions/{prescription}/send-to-reception', [PrescriptionController::class, 'sendToReception'])
        ->middleware('role:'.UserRole::Doctor->value.','.UserRole::Pharmacist->value.','.UserRole::Admin->value)
        ->name('prescriptions.send-to-reception');
    Route::post('prescriptions/{prescription}/dispense', [PrescriptionController::class, 'dispense'])
        ->middleware('role:'.UserRole::Pharmacist->value.','.UserRole::Admin->value)
        ->name('prescriptions.dispense');

    Route::middleware('role:'.UserRole::Pharmacist->value.','.UserRole::Admin->value)
        ->resource('over-the-counter-sales', OverTheCounterSaleController::class)
        ->parameters(['over-the-counter-sales' => 'sale'])
        ->only(['index', 'create', 'store', 'destroy']);

    Route::post('over-the-counter-sales/{sale}/dispense', [OverTheCounterSaleController::class, 'dispense'])
        ->middleware('role:'.UserRole::Pharmacist->value.','.UserRole::Admin->value)
        ->name('over-the-counter-sales.dispense');

    Route::post('over-the-counter-sales/{sale}/pay', [OverTheCounterSaleController::class, 'pay'])
        ->middleware('role:'.UserRole::Receptionist->value.','.UserRole::Admin->value)
        ->name('over-the-counter-sales.pay');

    Route::get('over-the-counter-sales/{sale}/receipt', [OverTheCounterSaleController::class, 'receipt'])
        ->middleware('role:'.UserRole::Receptionist->value.','.UserRole::Admin->value)
        ->name('over-the-counter-sales.receipt');

    Route::post('lab-tests/{lab_test}/status', [LabTestController::class, 'updateStatus'])
        ->middleware('role:'.UserRole::LabTechnician->value.','.UserRole::Admin->value)
        ->name('lab-tests.status');
    Route::post('lab-tests/{lab_test}/result', [LabTestController::class, 'storeResult'])
        ->middleware('role:'.UserRole::LabTechnician->value.','.UserRole::Admin->value)
        ->name('lab-tests.result');

    Route::post('lab-tests/{lab_test}/send-to-reception', [LabTestController::class, 'sendToReception'])
        ->middleware('role:'.UserRole::LabTechnician->value.','.UserRole::Admin->value)
        ->name('lab-tests.send-to-reception');

    Route::post('invoices/{invoice}/pay', [InvoiceController::class, 'pay'])
        ->middleware('role:'.UserRole::Receptionist->value.','.UserRole::Admin->value)
        ->name('invoices.pay');

    Route::post('invoices/{invoice}/check', [InvoiceController::class, 'markAsChecked'])
        ->middleware('role:'.UserRole::Receptionist->value.','.UserRole::Admin->value)
        ->name('invoices.check');

    Route::get('invoices/{invoice}/receipt', [InvoiceController::class, 'receipt'])
        ->middleware('role:'.UserRole::Receptionist->value.','.UserRole::Admin->value)
        ->name('invoices.receipt');

    Route::get('invoices/{invoice}/prescription', [InvoiceController::class, 'prescriptionPdf'])
        ->middleware('role:'.UserRole::Receptionist->value.','.UserRole::Admin->value)
        ->name('invoices.prescription');

    Route::get('api/medicines/search', MedicineSearchController::class)
        ->middleware('role:'.UserRole::Doctor->value.','.UserRole::Pharmacist->value.','.UserRole::Admin->value)
        ->name('api.medicines.search');

    Route::prefix('api/notifications')->name('api.notifications.')->group(function () {
        Route::get('/', [NotificationController::class, 'index'])->name('index');
        Route::post('mark-all-read', [NotificationController::class, 'markAllRead'])->name('mark-all-read');
        Route::post('{id}/mark-read', [NotificationController::class, 'markRead'])->name('mark-read');
    });
});

require __DIR__.'/settings.php';
