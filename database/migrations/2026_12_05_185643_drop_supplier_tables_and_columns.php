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
        $hasSupplierId = Schema::hasColumn('medicine_purchases', 'supplier_id');
        $purchaseColumns = array_values(array_filter(
            ['supplier', 'payment_status', 'paid_amount', 'due_date', 'invoice_reference'],
            fn (string $column) => Schema::hasColumn('medicine_purchases', $column),
        ));

        if ($hasSupplierId || $purchaseColumns !== []) {
            Schema::table('medicine_purchases', function (Blueprint $table) use ($hasSupplierId, $purchaseColumns) {
                if ($hasSupplierId) {
                    $table->dropConstrainedForeignId('supplier_id');
                }

                if ($purchaseColumns !== []) {
                    $table->dropColumn($purchaseColumns);
                }
            });
        }

        if (Schema::hasTable('medicine_batches') && Schema::hasColumn('medicine_batches', 'supplier_id')) {
            Schema::table('medicine_batches', function (Blueprint $table) {
                $table->dropConstrainedForeignId('supplier_id');
            });
        }

        Schema::dropIfExists('supplier_payments');
        Schema::dropIfExists('suppliers');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::create('suppliers', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('company_name')->nullable();
            $table->string('contact_person')->nullable();
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->text('address')->nullable();
            $table->string('tax_number')->nullable();
            $table->string('payment_terms')->nullable()->default('Immediate');
            $table->text('notes')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::table('medicine_purchases', function (Blueprint $table) {
            $table->foreignId('supplier_id')->nullable()->after('medicine_id')->constrained('suppliers')->nullOnDelete();
            $table->string('supplier')->nullable();
            $table->string('payment_status')->default('paid');
            $table->decimal('paid_amount', 12, 2)->default(0);
            $table->date('due_date')->nullable();
            $table->string('invoice_reference')->nullable();
        });

        if (Schema::hasTable('medicine_batches') && ! Schema::hasColumn('medicine_batches', 'supplier_id')) {
            Schema::table('medicine_batches', function (Blueprint $table) {
                $table->foreignId('supplier_id')->nullable()->constrained('suppliers')->nullOnDelete();
            });
        }

        Schema::create('supplier_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('supplier_id')->constrained('suppliers')->cascadeOnDelete();
            $table->foreignId('medicine_purchase_id')->nullable()->constrained('medicine_purchases')->nullOnDelete();
            $table->decimal('amount', 12, 2);
            $table->string('payment_method')->default('cash');
            $table->string('reference_number')->nullable();
            $table->timestamp('paid_at');
            $table->text('notes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }
};
