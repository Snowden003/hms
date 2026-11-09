<?php

namespace Tests\Feature;

use App\Models\Patient;
use App\Models\User;
use App\Models\Visit;
use App\Notifications\NewVisitNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NotificationPollingTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_fetch_notifications(): void
    {
        $doctor = User::factory()->doctor()->create();

        $this->actingAs($doctor)
            ->getJson('/api/notifications')
            ->assertOk()
            ->assertJsonIsArray();
    }

    public function test_unauthenticated_user_cannot_fetch_notifications(): void
    {
        $this->getJson('/api/notifications')
            ->assertUnauthorized();
    }

    public function test_unread_notifications_are_returned(): void
    {
        $doctor = User::factory()->doctor()->create();
        $patient = Patient::factory()->create();
        $visit = Visit::factory()->create([
            'patient_id' => $patient->id,
            'doctor_id' => $doctor->id,
        ]);

        $doctor->notify(new NewVisitNotification($visit));

        $response = $this->actingAs($doctor)
            ->getJson('/api/notifications')
            ->assertOk();

        $data = $response->json();
        $this->assertCount(1, $data);
        $this->assertArrayHasKey('data', $data[0]);
        $this->assertArrayHasKey('title', $data[0]['data']);
    }

    public function test_mark_all_read_clears_notifications(): void
    {
        $doctor = User::factory()->doctor()->create();
        $patient = Patient::factory()->create();
        $visit = Visit::factory()->create([
            'patient_id' => $patient->id,
            'doctor_id' => $doctor->id,
        ]);

        $doctor->notify(new NewVisitNotification($visit));
        $this->assertCount(1, $doctor->unreadNotifications()->get());

        $this->actingAs($doctor)
            ->postJson('/api/notifications/mark-all-read')
            ->assertOk()
            ->assertJson(['ok' => true]);

        $this->assertCount(0, $doctor->fresh()->unreadNotifications()->get());
    }

    public function test_mark_single_notification_read(): void
    {
        $doctor = User::factory()->doctor()->create();
        $patient = Patient::factory()->create();
        $visit = Visit::factory()->create([
            'patient_id' => $patient->id,
            'doctor_id' => $doctor->id,
        ]);

        $doctor->notify(new NewVisitNotification($visit));
        $notificationId = $doctor->unreadNotifications()->first()->id;

        $this->actingAs($doctor)
            ->postJson("/api/notifications/{$notificationId}/mark-read")
            ->assertOk()
            ->assertJson(['ok' => true]);

        $this->assertCount(0, $doctor->fresh()->unreadNotifications()->get());
    }

    public function test_quick_check_in_notifies_doctor_and_admin(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $doctor = User::factory()->doctor()->create();
        $admin = User::factory()->admin()->create();
        $patient = Patient::factory()->create();

        $this->actingAs($receptionist)
            ->post(route('dashboards.reception.check-in'), [
                'patient_id' => $patient->id,
                'doctor_id' => $doctor->id,
                'service_type' => 'doctor_visit',
                'complaint' => 'Headache and fever',
            ])
            ->assertRedirect(route('dashboards.reception'));

        $this->assertCount(1, $doctor->fresh()->unreadNotifications()->get());
        $this->assertCount(1, $admin->fresh()->unreadNotifications()->get());
    }

    public function test_quick_check_in_for_laboratory_notifies_lab_tech_and_admin(): void
    {
        $receptionist = User::factory()->receptionist()->create();
        $labTech = User::factory()->labTechnician()->create();
        $admin = User::factory()->admin()->create();
        $patient = Patient::factory()->create();

        $this->actingAs($receptionist)
            ->post(route('dashboards.reception.check-in'), [
                'patient_id' => $patient->id,
                'service_type' => 'laboratory',
                'complaint' => 'Blood count requested',
            ])
            ->assertRedirect(route('dashboards.reception'));

        $this->assertCount(1, $labTech->fresh()->unreadNotifications()->get());
        $this->assertCount(1, $admin->fresh()->unreadNotifications()->get());
    }
}
