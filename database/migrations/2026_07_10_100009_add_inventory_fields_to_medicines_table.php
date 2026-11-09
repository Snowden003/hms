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
            $table->string('family')->nullable()->after('category');
            $table->string('type')->nullable()->after('family');
            $table->decimal('purchase_price', 12, 2)->default(0)->after('unit_price');
            $table->decimal('sale_price', 12, 2)->default(0)->after('purchase_price');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('medicines', function (Blueprint $table) {
            $table->dropColumn(['family', 'type', 'purchase_price', 'sale_price']);
        });
    }
};
