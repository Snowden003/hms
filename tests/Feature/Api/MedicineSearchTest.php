<?php

namespace Tests\Feature\Api;

use App\Enums\UserRole;
use App\Models\Medicine;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MedicineSearchTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_returns_medicines_without_search_query(): void
    {
        $doctor = User::factory()->doctor()->create();
        Medicine::factory()->count(3)->create();
        Medicine::factory()->create(['stock_quantity' => 0]);

        $response = $this->actingAs($doctor)->getJson('/api/medicines/search');

        $response->assertOk()->assertJsonCount(3);
    }

    public function test_it_filters_medicines_by_query(): void
    {
        $doctor = User::factory()->doctor()->create();
        $target = Medicine::factory()->create([
            'name' => 'Paracetamol',
            'code' => 'PRCT-001',
        ]);
        Medicine::factory()->create([
            'name' => 'Ibuprofen',
            'code' => 'IBU-001',
        ]);

        $response = $this->actingAs($doctor)->getJson('/api/medicines/search?query=par');

        $response->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.id', $target->id);
    }

    public function test_it_excludes_medicines_without_stock(): void
    {
        $doctor = User::factory()->doctor()->create();
        Medicine::factory()->create([
            'name' => 'Out of stock',
            'stock_quantity' => 0,
        ]);

        $response = $this->actingAs($doctor)->getJson('/api/medicines/search');

        $response->assertOk()->assertJsonCount(0);
    }

    public function test_unauthorized_roles_cannot_search_medicines(): void
    {
        $receptionist = User::factory()->state(['role' => UserRole::Receptionist->value])->create();

        $response = $this->actingAs($receptionist)->getJson('/api/medicines/search');

        $response->assertStatus(302);
    }
}
