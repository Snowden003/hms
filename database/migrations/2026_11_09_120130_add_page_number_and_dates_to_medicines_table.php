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
        Schema::table('medicines', function (Blueprint $table) {
            $table->string('page_number')->nullable()->after('code');
            $table->date('manufacturing_date')->nullable()->after('page_number');
            $table->date('expiration_date')->nullable()->after('manufacturing_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('medicines', function (Blueprint $table) {
            $table->dropColumn(['page_number', 'manufacturing_date', 'expiration_date']);
        });
    }
};
