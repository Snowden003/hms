<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class AgentChatTest extends TestCase
{
    use RefreshDatabase;

    public function test_ai_chat_includes_sales_and_purchases_totals_in_context(): void
    {
        config()->set('services.ai.key', 'test-key');
        config()->set('services.ai.model', 'qwen/qwen3.8-flash');

        Http::fake([
            '*/chat/completions' => Http::response([
                'choices' => [['message' => ['content' => 'Net profit is 0.']]],
            ]),
        ]);

        $user = User::factory()->pharmacist()->create();

        $this->actingAs($user)
            ->post(route('dashboards.ai-agent.chat'), [
                'message' => 'What is my net profit this month?',
            ])
            ->assertOk()
            ->assertJson(['response' => 'Net profit is 0.']);

        Http::assertSent(function ($request): bool {
            $content = $request['messages'][0]['content'];
            $context = json_decode(substr($content, strpos($content, 'Data: ') + 6), true);

            return $request['model'] === 'qwen/qwen3.8-flash'
                && $context['period'] === 'month'
                && (float) $context['sales_and_purchases']['netProfit'] === 0.0;
        });
    }

    public function test_ai_chat_returns_the_provider_error_instead_of_a_generic_500(): void
    {
        config()->set('services.ai.key', 'test-key');

        Http::fake([
            '*/chat/completions' => Http::response([
                'error' => ['message' => 'Your account balance is insufficient for this paid model.'],
            ], 429),
        ]);

        $user = User::factory()->pharmacist()->create();

        $this->actingAs($user)
            ->post(route('dashboards.ai-agent.chat'), ['message' => 'Hello'])
            ->assertStatus(402)
            ->assertJson([
                'response' => 'Your account balance is insufficient for this paid model.',
            ]);
    }
}
