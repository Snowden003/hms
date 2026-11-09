<?php

namespace Tests\Feature\Auth;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class RoleBasedRedirectTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @param  array<string, string>  $roleConfig
     */
    #[DataProvider('roleRedirectProvider')]
    public function test_user_is_redirected_to_their_role_dashboard_after_login(array $roleConfig): void
    {
        $user = User::factory()->create([
            'email' => "{$roleConfig['role']}@example.com",
            'password' => bcrypt('password'),
            'role' => $roleConfig['role'],
        ]);

        $response = $this->post('/login', [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $response->assertRedirect(route($roleConfig['route']));
    }

    public static function roleRedirectProvider(): array
    {
        return [
            'receptionist' => [['role' => UserRole::Receptionist->value, 'route' => 'dashboards.reception']],
            'doctor' => [['role' => UserRole::Doctor->value, 'route' => 'dashboards.doctor']],
            'pharmacist' => [['role' => UserRole::Pharmacist->value, 'route' => 'dashboards.pharmacy']],
            'lab technician' => [['role' => UserRole::LabTechnician->value, 'route' => 'dashboards.laboratory']],
            'admin' => [['role' => UserRole::Admin->value, 'route' => 'dashboards.admin']],
        ];
    }
}
