<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('visits', function (Blueprint $table) {
            $table->text('diagnosis')->nullable()->after('complaint');
            $table->text('treatment_plan')->nullable()->after('notes');
            $table->json('vital_signs')->nullable()->after('treatment_plan');
            $table->date('follow_up_date')->nullable()->after('vital_signs');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('visits', function (Blueprint $table) {
            $table->dropColumn(['diagnosis', 'treatment_plan', 'vital_signs', 'follow_up_date']);
        });
    }
};
