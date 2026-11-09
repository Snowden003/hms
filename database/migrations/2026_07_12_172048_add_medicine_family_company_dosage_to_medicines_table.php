<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('medicines', function (Blueprint $table) {
            $table->foreignId('medicine_family_id')->nullable()->after('category')->constrained('medicine_families')->nullOnDelete();
            $table->string('company')->nullable()->after('type');
            $table->string('dosage')->nullable()->after('company');
        });

        DB::table('medicines')
            ->whereNotNull('family')
            ->distinct()
            ->select('family')
            ->get()
            ->each(function ($row) {
                $familyId = DB::table('medicine_families')->insertGetId([
                    'name' => $row->family,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                DB::table('medicines')->where('family', $row->family)->update([
                    'medicine_family_id' => $familyId,
                ]);
            });

        Schema::table('medicines', function (Blueprint $table) {
            $table->dropColumn('family');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('medicines', function (Blueprint $table) {
            $table->string('family')->nullable()->after('category');
        });

        DB::table('medicine_families')->get()->each(function ($family) {
            DB::table('medicines')->where('medicine_family_id', $family->id)->update([
                'family' => $family->name,
            ]);
        });

        Schema::table('medicines', function (Blueprint $table) {
            $table->dropForeign(['medicine_family_id']);
            $table->dropColumn(['medicine_family_id', 'company', 'dosage']);
        });
    }
};
