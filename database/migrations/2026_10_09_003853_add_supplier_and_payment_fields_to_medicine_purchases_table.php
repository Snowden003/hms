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
        Schema::table('medicine_purchases', function (Blueprint $table) {
            $table->foreignId('supplier_id')->nullable()->after('medicine_id')->constrained('suppliers')->nullOnDelete();
            $table->string('payment_status')->default('paid')->after('supplier');
            $table->decimal('paid_amount', 12, 2)->default(0)->after('payment_status');
            $table->date('due_date')->nullable()->after('paid_amount');
            $table->string('invoice_reference')->nullable()->after('due_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('medicine_purchases', function (Blueprint $table) {
            $table->dropForeign(['supplier_id']);
            $table->dropColumn(['supplier_id', 'payment_status', 'paid_amount', 'due_date', 'invoice_reference']);
        });
    }
};
