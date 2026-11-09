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
        Schema::table('users', function (Blueprint $table) {
            $table->string('specialty')->nullable()->after('name');
            $table->string('phone')->nullable()->after('specialty');
            $table->string('license_number')->nullable()->after('phone');
            $table->text('bio')->nullable()->after('license_number');
            $table->integer('consultation_fee')->nullable()->after('bio');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['specialty', 'phone', 'license_number', 'bio', 'consultation_fee']);
        });
    }
};
