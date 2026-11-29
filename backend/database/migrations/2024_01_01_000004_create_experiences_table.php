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
        Schema::create('experiences', function (Blueprint $table) {
            $table->id();
            $table->string('role_title');
            $table->string('company');
            $table->string('location')->nullable();
            $table->string('employment_type')->default('CDI'); // CDI, Freelance, Alternance
            $table->date('start_date');
            $table->date('end_date')->nullable();
            $table->boolean('is_current')->default(false);
            $table->text('description')->nullable();
            $table->jsonb('achievements')->nullable();
            $table->jsonb('technologies')->nullable();
            $table->integer('display_order')->default(0);
            $table->timestamps();

            $table->index(['display_order', 'start_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('experiences');
    }
};
