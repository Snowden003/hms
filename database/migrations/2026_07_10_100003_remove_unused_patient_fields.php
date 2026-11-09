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
        Schema::table('patients', function (Blueprint $table) {
            $table->dropUnique('patients_national_id_unique');
            $table->dropColumn(['national_id', 'date_of_birth', 'address', 'allergies']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('patients', function (Blueprint $table) {
            $table->string('national_id')->unique()->nullable()->after('full_name');
            $table->date('date_of_birth')->nullable()->after('phone');
            $table->text('address')->nullable()->after('gender');
            $table->text('allergies')->nullable()->after('address');
        });
    }
};
