<?php

namespace App\Http\Controllers\AI;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Expense;
use App\Models\Invoice;
use App\Models\LabTest;
use App\Models\Medicine;
use App\Models\Patient;
use App\Models\Prescription;
use App\Models\User;
use App\Models\Visit;
use App\Services\AI\AiChatClient;
use App\Services\AI\PurchaseSalesAgent;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;

class AgentChatController extends Controller
{
    protected $aiChat;

    public function __construct(AiChatClient $aiChat)
    {
        $this->aiChat = $aiChat;
    }

    public function chat(Request $request)
    {
        $message = $request->input('message');

        if ($message === null || $message === '') {
            return response()->json(['response' => 'Please provide a message.'], 400);
        }

        // Gather relevant database context for the query
        $context = $this->gatherContext($message);

        // Send to IteraCompute API
        $reply = $this->aiChat->reply($message, $context);

        if ($reply === null) {
            $error = $this->aiChat->lastError
                ?? 'I\'m sorry, I encountered an error processing your request. Please try again later.';
            $status = str_contains(strtolower($error), 'insufficient') ? 402 : 502;

            return response()->json(['response' => $error], $status);
        }

        return response()->json(['response' => $reply]);
    }

    /**
     * Gather relevant database context based on the user's message.
     */
    protected function gatherContext(string $message): array
    {
        $context = [];

        // Extract keywords to determine what data to fetch
        $lowerMessage = strtolower($message);

        // Check if user is asking about patients
        if (preg_match('/patient/i', $lowerMessage)) {
            $context['patients_count'] = Patient::count();
            // Try to extract patient name or ID for specific queries
            if (preg_match('/patient\s+([a-z\s]+)/i', $lowerMessage, $matches)) {
                $patient = Patient::where('name', 'like', '%'.$matches[1].'%')->first();
                if ($patient) {
                    $context['patient_found'] = true;
                    $context['patient'] = $patient->only(['id', 'name', 'phone', 'national_id']);
                }
            }
        }

        // Check if user is asking about visits
        if (preg_match('/visit/i', $lowerMessage)) {
            $context['visits_count'] = Visit::count();
        }

        // Check if user is asking about prescriptions
        if (preg_match('/prescription/i', $lowerMessage)) {
            $context['prescriptions_count'] = Prescription::count();
        }

        // Check if user is asking about lab tests
        if (preg_match('/lab(test| exam| diagnosis)/i', $lowerMessage)) {
            $context['lab_tests_count'] = LabTest::count();
        }

        // Check if user is asking about medicines
        if (preg_match('/medicine/i', $lowerMessage)) {
            $context['medicines_count'] = Medicine::count();
        }

        // Check if user is asking about invoices
        if (preg_match('/invoice/i', $lowerMessage)) {
            $context['invoices_count'] = Invoice::count();
        }

        // Check if user is asking about expenses
        if (preg_match('/expense/i', $lowerMessage)) {
            $context['expenses_count'] = Expense::count();
        }

        // Check if user is asking about users/staff
        if (preg_match('/staff|user|doctor|pharmacist|receptionist|technician/i', $lowerMessage)) {
            $context['users_count'] = User::count();
        }

        // Check if user is asking about money/financial
        if (preg_match('/(cost|price|payment|paid|total|revenue|earnings|sale|purchase|profit)/i', $lowerMessage)) {
            $context['total_invoices'] = Invoice::where('status', 'paid')->count();
            $context['pending_invoices'] = Invoice::where('status', 'pending')->count();

            $period = $this->detectPeriod($lowerMessage);
            $context['period'] = $period;
            $context['sales_and_purchases'] = (new PurchaseSalesAgent)->calculateAll(...$this->periodRange($period));
        }

        // Always include system info
        $context['system'] = 'HMS Hospital Management System';
        $context['roles'] = array_map(fn (UserRole $role): string => $role->value, UserRole::cases());

        return $context;
    }

    private function detectPeriod(string $message): string
    {
        return match (true) {
            str_contains($message, 'week') => 'week',
            str_contains($message, 'month') => 'month',
            default => 'day',
        };
    }

    /**
     * @return array{0: CarbonInterface, 1: CarbonInterface}
     */
    private function periodRange(string $period): array
    {
        return match ($period) {
            'week' => [now()->startOfWeek(), now()->endOfWeek()],
            'month' => [now()->startOfMonth(), now()->endOfMonth()],
            default => [now()->startOfDay(), now()->endOfDay()],
        };
    }
}
