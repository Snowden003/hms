<?php

namespace App\Services\AI;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class AiChatClient
{
    public ?string $lastError = null;

    /**
     * Send a chat message to the configured OpenAI-compatible provider and return the reply, or null on failure.
     *
     * @param  array<string, mixed>  $context
     */
    public function reply(string $message, array $context): ?string
    {
        $this->lastError = null;

        $key = config('services.ai.key');

        if (blank($key)) {
            $this->lastError = 'The AI provider API key is not configured.';

            return null;
        }

        try {
            $response = Http::withToken($key)
                ->timeout((int) config('services.ai.timeout', 30))
                ->acceptJson()
                ->post(rtrim((string) config('services.ai.base_url'), '/').'/chat/completions', [
                    'model' => config('services.ai.model'),
                    'messages' => [
                        [
                            'role' => 'system',
                            'content' => 'You are a pharmacy purchase and sales assistant. '
                                .'Answer in one or two short sentences using only the exact figures in the data. '
                                .'Data: '.json_encode($context),
                        ],
                        ['role' => 'user', 'content' => $message],
                    ],
                    'temperature' => 0.2,
                    'max_tokens' => 400,
                ]);

            if ($response->failed()) {
                $this->lastError = (string) ($response->json('error.message') ?? 'The AI provider request failed.');

                Log::warning('AI provider request failed', [
                    'status' => $response->status(),
                    'error' => $response->json('error.message'),
                ]);

                return null;
            }

            $reply = trim((string) $response->json('choices.0.message.content'));

            if ($reply === '') {
                $this->lastError = 'The AI provider returned an empty response.';
            }

            return $reply !== '' ? $reply : null;
        } catch (Throwable $exception) {
            $this->lastError = 'The AI provider could not be reached.';

            Log::warning('AI provider request error', [
                'message' => $exception->getMessage(),
            ]);

            return null;
        }
    }
}
