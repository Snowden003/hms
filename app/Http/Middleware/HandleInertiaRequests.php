<?php

namespace App\Http\Middleware;

use App\Models\Invoice;
use App\Models\Prescription;
use App\Models\Visit;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $waitingPatientsCount = 0;
        $pendingPrescriptionsCount = 0;
        $unpaidPaymentsCount = 0;

        if ($user !== null && $user->hasRole('doctor')) {
            $waitingPatientsCount = Visit::where('doctor_id', $user->id)
                ->where('status', 'waiting')
                ->count();
        }

        if ($user !== null && $user->hasRole('pharmacist')) {
            $pendingPrescriptionsCount = Prescription::where('status', 'sent')->count();
        }

        if ($user !== null && ($user->hasRole('receptionist') || $user->hasRole('admin'))) {
            $unpaidPaymentsCount = Invoice::where('status', '!=', 'paid')->count();
        }

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user,
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'waitingPatientsCount' => $waitingPatientsCount,
            'pendingPrescriptionsCount' => $pendingPrescriptionsCount,
            'unpaidPaymentsCount' => $unpaidPaymentsCount,
        ];
    }
}
