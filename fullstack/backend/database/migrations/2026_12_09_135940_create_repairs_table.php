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
        // REPAIRS
        // APPOINTMENTS -> REPAIRS
        // EMPLOYEES -> REPAIRS
        Schema::create('repairs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('appointment_id')
                  ->unique()
                  ->constrained('appointments')
                  ->cascadeOnDelete();
            $table->foreignId('employee_id')
                  ->constrained('employees')
                  ->restrictOnDelete();
            $table->text('description')->nullable();
            $table->text('note')->nullable();
            $table->string('status')->default('approved');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('repairs');
    }
};
